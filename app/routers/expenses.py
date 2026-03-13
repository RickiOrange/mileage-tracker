import json
from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel

from app.config import settings
from app.integrations.notion import NotionClient
from app.services.ocr import ReceiptOCRService
from app.services.storage import ReceiptStorage

router = APIRouter(prefix="/api", tags=["expenses"])


# --- Pydantic Models ---

class OCRResponse(BaseModel):
    supplier: str | None = None
    date: str | None = None
    amount: float | None = None
    description: str | None = None
    invoice_number: str | None = None
    line_items: list[dict] | None = None
    confidence: float | None = None
    receipt_path: str | None = None


class ExpenseRequest(BaseModel):
    date: str
    invoice: str = ""
    code: str
    supplier: str
    description: str
    amount: float
    payment_method: str
    customer: str
    receipt_path: str | None = None
    receipt_data_json: str | None = None
    is_test: bool = False


class ExpenseResponse(BaseModel):
    success: bool
    message: str
    expense_id: str | None = None


# Expense category codes from user's Excel template
EXPENSE_CODES = {
    "5311": "Arabella (Consultancy)",
    "5320": "Stationary",
    "5601": "Honda Fuel",
    "5602": "Honda Maintenance",
    "5603": "Ford Fuel",
    "5604": "Ford Maintenance",
    "5605": "Suzuki Fuel",
    "5610": "Entertainment",
    "5620": "Accommodation",
    "5630": "Gifts",
    "5640": "Groceries & Food",
    "6201": "28 Boegoe Maintenance",
    "6202": "Under Oaks Maintenance",
    "6301": "28 Boegoe Rates and Taxes",
    "6401": "28 Boegoe Insurance",
}

PAYMENT_METHODS = ["cheque", "banking_fee", "transfer", "card"]


# --- Endpoints ---

@router.post("/expenses/scan-receipt", response_model=OCRResponse)
async def scan_receipt(file: UploadFile = File(...)):
    """Upload a receipt image and extract data via Claude OCR."""
    if not settings.anthropic_api_key:
        raise HTTPException(
            status_code=500, detail="Anthropic API key not configured"
        )

    allowed_types = ["image/jpeg", "image/png", "image/webp", "image/gif"]
    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type: {file.content_type}. Use JPEG, PNG, WebP, or GIF.",
        )

    image_bytes = await file.read()
    if len(image_bytes) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large. Maximum 10MB.")

    # Save receipt image
    storage = ReceiptStorage(settings.receipt_storage_dir)
    receipt_path = await storage.save_receipt(
        image_bytes, file.filename or "receipt.jpg"
    )

    # OCR extraction
    ocr = ReceiptOCRService(settings.anthropic_api_key)
    try:
        extracted = ocr.extract_receipt_data(image_bytes, file.content_type)
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"OCR extraction failed: {e}"
        )

    return OCRResponse(
        supplier=extracted.get("supplier"),
        date=extracted.get("date"),
        amount=extracted.get("amount"),
        description=extracted.get("description"),
        invoice_number=extracted.get("invoice_number"),
        line_items=extracted.get("line_items"),
        confidence=extracted.get("confidence"),
        receipt_path=receipt_path,
    )


@router.post("/expenses", response_model=ExpenseResponse)
async def create_expense(expense: ExpenseRequest):
    """Create a new expense entry in Notion."""
    if expense.code not in EXPENSE_CODES:
        raise HTTPException(
            status_code=400, detail=f"Invalid expense code: {expense.code}"
        )
    if expense.payment_method not in PAYMENT_METHODS:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid payment method: {expense.payment_method}. "
                   f"Must be one of: {', '.join(PAYMENT_METHODS)}",
        )
    if expense.amount <= 0:
        raise HTTPException(
            status_code=400, detail="Amount must be greater than zero"
        )

    if expense.is_test:
        return ExpenseResponse(
            success=True,
            message=f"TEST — Expense logged: R{expense.amount:.2f} at {expense.supplier} (not saved)",
        )

    if not settings.notion_expenses_database_id:
        raise HTTPException(
            status_code=500,
            detail="Notion expenses database ID not configured",
        )

    notion = NotionClient(settings.notion_api_key, settings.notion_database_id)
    try:
        result = await notion.create_expense(
            database_id=settings.notion_expenses_database_id,
            date_str=expense.date,
            invoice=expense.invoice,
            code=expense.code,
            supplier=expense.supplier,
            description=expense.description,
            amount=expense.amount,
            payment_method=expense.payment_method,
            customer=expense.customer,
            receipt_path=expense.receipt_path,
            receipt_data_json=expense.receipt_data_json,
        )
    except Exception as e:
        raise HTTPException(
            status_code=500, detail=f"Failed to save to Notion: {e}"
        )

    return ExpenseResponse(
        success=True,
        message=f"Expense logged: R{expense.amount:.2f} at {expense.supplier}",
        expense_id=result.get("id"),
    )


@router.get("/expenses/codes")
async def get_expense_codes():
    """Return the list of expense category codes."""
    return {
        "codes": [{"code": k, "label": v} for k, v in EXPENSE_CODES.items()]
    }
