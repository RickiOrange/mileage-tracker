from io import BytesIO
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side


class ExcelExporter:
    """Export expenses to Excel matching the user's template format."""

    HEADERS = [
        "Date", "Invoice", "Code", "Supplier",
        "Expense/income Description", "Income",
        "Cheque Expenses", "Banking Fee", "Balance",
        "Transfer", "Card Expenses", "Balance",
    ]

    # Maps payment_method to 1-indexed column number
    PAYMENT_METHOD_COLUMN = {
        "cheque": 7,       # Column G
        "banking_fee": 8,  # Column H
        "transfer": 10,    # Column J
        "card": 11,        # Column K
    }

    def export(self, expenses: list[dict]) -> bytes:
        """Generate Excel bytes from Notion expense records."""
        wb = Workbook()
        ws = wb.active
        ws.title = "Expenses"

        header_fill = PatternFill(
            start_color="1a1a24", end_color="1a1a24", fill_type="solid"
        )
        header_font = Font(color="FFFFFF", bold=True, size=11)
        thin_border = Border(bottom=Side(style="thin", color="DDDDDD"))

        for col, header in enumerate(self.HEADERS, 1):
            cell = ws.cell(row=1, column=col, value=header)
            cell.fill = header_fill
            cell.font = header_font
            cell.alignment = Alignment(horizontal="center")

        widths = [12, 14, 8, 22, 30, 12, 14, 12, 12, 12, 14, 12]
        for i, w in enumerate(widths, 1):
            col_letter = chr(64 + i) if i <= 26 else chr(64 + (i - 1) // 26) + chr(65 + (i - 1) % 26)
            ws.column_dimensions[col_letter].width = w

        running_balance_cheque = 0.0
        running_balance_card = 0.0

        for row_idx, expense in enumerate(expenses, 2):
            props = expense.get("properties", {})

            date_val = props.get("date", {}).get("date", {}).get("start", "")
            invoice = self._get_text(props, "invoice")
            code = self._get_text(props, "code")
            supplier = self._get_text(props, "supplier")
            description = self._get_text(props, "description")
            amount = props.get("amount", {}).get("number", 0) or 0
            payment = self._get_select(props, "payment method")

            ws.cell(row=row_idx, column=1, value=date_val)
            ws.cell(row=row_idx, column=2, value=invoice)
            ws.cell(row=row_idx, column=3, value=code)
            ws.cell(row=row_idx, column=4, value=supplier)
            ws.cell(row=row_idx, column=5, value=description)

            target_col = self.PAYMENT_METHOD_COLUMN.get(payment)
            if target_col:
                ws.cell(row=row_idx, column=target_col, value=amount)

            if payment in ("cheque", "banking_fee"):
                running_balance_cheque += amount
                ws.cell(row=row_idx, column=9, value=running_balance_cheque)
            elif payment in ("transfer", "card"):
                running_balance_card += amount
                ws.cell(row=row_idx, column=12, value=running_balance_card)

            for c in range(1, 13):
                ws.cell(row=row_idx, column=c).border = thin_border

        # Codes reference sheet
        from app.routers.expenses import EXPENSE_CODES

        codes_ws = wb.create_sheet("Codes")
        codes_ws.cell(row=1, column=1, value="Code").font = Font(bold=True)
        codes_ws.cell(row=1, column=2, value="Description").font = Font(bold=True)
        for i, (code, label) in enumerate(EXPENSE_CODES.items(), 2):
            codes_ws.cell(row=i, column=1, value=int(code))
            codes_ws.cell(row=i, column=2, value=label)

        buffer = BytesIO()
        wb.save(buffer)
        return buffer.getvalue()

    @staticmethod
    def _get_text(props: dict, key: str) -> str:
        rt = props.get(key, {}).get("rich_text", [])
        return rt[0].get("text", {}).get("content", "") if rt else ""

    @staticmethod
    def _get_select(props: dict, key: str) -> str:
        sel = props.get(key, {}).get("select")
        return sel.get("name", "") if sel else ""
