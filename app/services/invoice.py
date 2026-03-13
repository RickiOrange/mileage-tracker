from datetime import datetime
from io import BytesIO
from fpdf import FPDF


class InvoiceGenerator:
    """Generate PDF invoices combining trip mileage and expenses."""

    def generate(
        self,
        customer: str,
        trips: list[dict],
        expenses: list[dict],
        cost_per_km: float,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> bytes:
        """Generate PDF bytes from trips and expenses data."""
        # Parse trip data
        trip_rows = []
        total_distance = 0.0
        total_mileage_cost = 0.0
        for t in trips:
            props = t.get("properties", {})
            start_m = props.get("Starting mileage", {}).get("number", 0) or 0
            end_m = props.get("ending mileage", {}).get("number", 0) or 0
            dist = end_m - start_m
            cost = dist * cost_per_km
            total_distance += dist
            total_mileage_cost += cost
            trip_rows.append({
                "date": self._get_text(props, "Date of trip"),
                "from_loc": self._get_select(props, "From"),
                "to": self._get_text(props, "To"),
                "purpose": self._get_text(props, "Destination/purpose of travel"),
                "distance": dist,
                "cost": cost,
            })

        # Parse expense data
        expense_rows = []
        total_expenses = 0.0
        for e in expenses:
            props = e.get("properties", {})
            amount = props.get("amount", {}).get("number", 0) or 0
            total_expenses += amount
            expense_rows.append({
                "date": props.get("date", {}).get("date", {}).get("start", ""),
                "supplier": self._get_text(props, "supplier"),
                "description": self._get_text(props, "description"),
                "invoice": self._get_text(props, "invoice"),
                "amount": amount,
            })

        period = f"{start_date or 'start'} to {end_date or 'present'}"
        generated_date = datetime.now().strftime("%Y-%m-%d")
        grand_total = total_mileage_cost + total_expenses

        # Build PDF
        pdf = FPDF()
        pdf.set_auto_page_break(auto=True, margin=20)
        pdf.add_page()

        # Title
        pdf.set_font("Helvetica", "B", 20)
        pdf.set_text_color(26, 26, 36)
        pdf.cell(0, 12, "Invoice", new_x="LMARGIN", new_y="NEXT")
        pdf.set_draw_color(37, 99, 235)
        pdf.set_line_width(0.8)
        pdf.line(10, pdf.get_y(), 200, pdf.get_y())
        pdf.ln(6)

        # Header info
        pdf.set_font("Helvetica", "", 10)
        pdf.set_text_color(60, 60, 60)
        pdf.cell(0, 6, f"Customer:  {customer}", new_x="LMARGIN", new_y="NEXT")
        pdf.cell(0, 6, f"Period:  {period}", new_x="LMARGIN", new_y="NEXT")
        pdf.cell(0, 6, f"Generated:  {generated_date}", new_x="LMARGIN", new_y="NEXT")
        pdf.ln(6)

        # Mileage Trips table
        if trip_rows:
            pdf.set_font("Helvetica", "B", 14)
            pdf.set_text_color(37, 99, 235)
            pdf.cell(0, 10, "Mileage Trips", new_x="LMARGIN", new_y="NEXT")

            # Table header
            pdf.set_font("Helvetica", "B", 9)
            pdf.set_fill_color(26, 26, 36)
            pdf.set_text_color(224, 224, 230)
            col_w = [24, 26, 30, 44, 28, 28]
            headers = ["Date", "From", "To", "Purpose", "Dist (km)", "Amount (R)"]
            for i, h in enumerate(headers):
                pdf.cell(col_w[i], 8, h, border=1, fill=True,
                         align="R" if i >= 4 else "L")
            pdf.ln()

            # Table rows
            pdf.set_font("Helvetica", "", 9)
            pdf.set_text_color(51, 51, 51)
            for row in trip_rows:
                pdf.set_fill_color(248, 248, 250)
                pdf.cell(col_w[0], 7, str(row["date"])[:12], border="B")
                pdf.cell(col_w[1], 7, str(row["from_loc"])[:14], border="B")
                pdf.cell(col_w[2], 7, str(row["to"])[:16], border="B")
                pdf.cell(col_w[3], 7, str(row["purpose"])[:24], border="B")
                pdf.cell(col_w[4], 7, f"{row['distance']:.0f}", border="B", align="R")
                pdf.cell(col_w[5], 7, f"{row['cost']:.2f}", border="B", align="R")
                pdf.ln()

            # Total row
            pdf.set_font("Helvetica", "B", 9)
            pdf.set_fill_color(232, 232, 240)
            pdf.cell(sum(col_w[:4]), 8, "Total Mileage", border=1, fill=True)
            pdf.cell(col_w[4], 8, f"{total_distance:.0f} km", border=1, fill=True, align="R")
            pdf.cell(col_w[5], 8, f"R{total_mileage_cost:.2f}", border=1, fill=True, align="R")
            pdf.ln(12)

        # Expenses table
        if expense_rows:
            pdf.set_font("Helvetica", "B", 14)
            pdf.set_text_color(37, 99, 235)
            pdf.cell(0, 10, "Expenses", new_x="LMARGIN", new_y="NEXT")

            # Table header
            pdf.set_font("Helvetica", "B", 9)
            pdf.set_fill_color(26, 26, 36)
            pdf.set_text_color(224, 224, 230)
            exp_col_w = [24, 38, 48, 30, 30]
            exp_headers = ["Date", "Supplier", "Description", "Invoice", "Amount (R)"]
            for i, h in enumerate(exp_headers):
                pdf.cell(exp_col_w[i], 8, h, border=1, fill=True,
                         align="R" if i == 4 else "L")
            pdf.ln()

            # Table rows
            pdf.set_font("Helvetica", "", 9)
            pdf.set_text_color(51, 51, 51)
            for row in expense_rows:
                pdf.cell(exp_col_w[0], 7, str(row["date"])[:12], border="B")
                pdf.cell(exp_col_w[1], 7, str(row["supplier"])[:20], border="B")
                pdf.cell(exp_col_w[2], 7, str(row["description"])[:26], border="B")
                pdf.cell(exp_col_w[3], 7, str(row["invoice"])[:16], border="B")
                pdf.cell(exp_col_w[4], 7, f"{row['amount']:.2f}", border="B", align="R")
                pdf.ln()

            # Total row
            pdf.set_font("Helvetica", "B", 9)
            pdf.set_fill_color(232, 232, 240)
            pdf.cell(sum(exp_col_w[:4]), 8, "Total Expenses", border=1, fill=True)
            pdf.cell(exp_col_w[4], 8, f"R{total_expenses:.2f}", border=1, fill=True, align="R")
            pdf.ln(12)

        # Grand total box
        pdf.set_fill_color(240, 244, 255)
        pdf.set_draw_color(37, 99, 235)
        pdf.rect(10, pdf.get_y(), 190, 16, style="DF")
        pdf.set_font("Helvetica", "B", 16)
        pdf.set_text_color(26, 26, 36)
        pdf.set_y(pdf.get_y() + 3)
        pdf.cell(0, 10, f"Grand Total: R{grand_total:.2f}", align="C")

        buffer = BytesIO()
        pdf.output(buffer)
        return buffer.getvalue()

    @staticmethod
    def _get_text(props: dict, key: str) -> str:
        rt = props.get(key, {}).get("rich_text", [])
        return rt[0].get("text", {}).get("content", "") if rt else ""

    @staticmethod
    def _get_select(props: dict, key: str) -> str:
        sel = props.get(key, {}).get("select")
        return sel.get("name", "") if sel else ""
