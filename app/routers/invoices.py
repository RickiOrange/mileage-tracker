from datetime import datetime
from io import BytesIO
from fastapi import APIRouter, HTTPException, Query
from fastapi.responses import StreamingResponse

from app.config import settings
from app.integrations.notion import NotionClient
from app.services.invoice import InvoiceGenerator
from app.services.excel_export import ExcelExporter

router = APIRouter(prefix="/api", tags=["invoices"])


@router.get("/invoices/generate")
async def generate_invoice(
    customer: str = Query(..., description="Customer/destination name"),
    start_date: str = Query(None, description="Start date YYYY-MM-DD"),
    end_date: str = Query(None, description="End date YYYY-MM-DD"),
):
    """Generate a PDF invoice for a customer including trips and expenses."""
    notion = NotionClient(settings.notion_api_key, settings.notion_database_id)

    trips = await notion.query_trips(customer=customer)

    expenses = []
    if settings.notion_expenses_database_id:
        expenses = await notion.query_expenses(
            database_id=settings.notion_expenses_database_id,
            customer=customer,
            start_date=start_date,
            end_date=end_date,
        )

    if not trips and not expenses:
        raise HTTPException(
            status_code=404,
            detail=f"No trips or expenses found for {customer}",
        )

    generator = InvoiceGenerator()
    pdf_bytes = generator.generate(
        customer=customer,
        trips=trips,
        expenses=expenses,
        cost_per_km=settings.default_cost_per_km,
        start_date=start_date,
        end_date=end_date,
    )

    filename = f"invoice_{customer.replace(' ', '_')}_{datetime.now().strftime('%Y%m%d')}.pdf"
    return StreamingResponse(
        BytesIO(pdf_bytes),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/invoices/export-excel")
async def export_excel(
    start_date: str = Query(None),
    end_date: str = Query(None),
):
    """Export all expenses as Excel matching the user's template format."""
    if not settings.notion_expenses_database_id:
        raise HTTPException(
            status_code=500,
            detail="Notion expenses database ID not configured",
        )

    notion = NotionClient(settings.notion_api_key, settings.notion_database_id)
    expenses = await notion.query_expenses(
        database_id=settings.notion_expenses_database_id,
        start_date=start_date,
        end_date=end_date,
    )

    exporter = ExcelExporter()
    excel_bytes = exporter.export(expenses)

    filename = f"expenses_{datetime.now().strftime('%Y%m%d')}.xlsx"
    return StreamingResponse(
        BytesIO(excel_bytes),
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/invoices/customers")
async def list_customers():
    """Get unique customer/destination names from both trips and expenses."""
    notion = NotionClient(settings.notion_api_key, settings.notion_database_id)

    trips = await notion.query_trips()

    expenses = []
    if settings.notion_expenses_database_id:
        expenses = await notion.query_expenses(
            database_id=settings.notion_expenses_database_id,
        )

    customers = set()
    for trip in trips:
        to_val = trip.get("properties", {}).get("To", {}).get("rich_text", [])
        if to_val:
            name = to_val[0].get("text", {}).get("content", "")
            if name:
                customers.add(name)

    for expense in expenses:
        cust_sel = expense.get("properties", {}).get("Customer", {}).get("select")
        if cust_sel:
            name = cust_sel.get("name", "")
            if name:
                customers.add(name)

    return {"customers": sorted(customers)}
