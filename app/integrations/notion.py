import httpx
from datetime import datetime


class NotionClient:
    BASE_URL = "https://api.notion.com/v1"
    API_VERSION = "2022-06-28"

    def __init__(self, api_key: str, database_id: str):
        self.api_key = api_key
        self.database_id = database_id
        self.headers = {
            "Authorization": f"Bearer {api_key}",
            "Notion-Version": self.API_VERSION,
            "Content-Type": "application/json",
        }

    async def create_trip(
        self,
        date_str: str,
        from_location: str,
        to_location: str,
        purpose: str,
        vehicle: str,
        starting_mileage: float,
        ending_mileage: float,
        cost_per_km: float,
    ) -> dict:
        """Create a new trip entry in the Notion database."""
        properties = {
            "Name": {
                "title": [{"text": {"content": date_str}}]
            },
            "Date of trip": {
                "rich_text": [{"text": {"content": date_str}}]
            },
            "From": {
                "select": {"name": from_location}
            },
            "To": {
                "rich_text": [{"text": {"content": to_location}}]
            },
            "Destination/purpose of travel": {
                "rich_text": [{"text": {"content": purpose}}]
            },
            "Vehicle": {
                "select": {"name": vehicle}
            },
            "Starting mileage": {
                "number": starting_mileage
            },
            "ending mileage": {
                "number": ending_mileage
            },
            "cost per km": {
                "number": cost_per_km
            },
        }

        payload = {
            "parent": {"database_id": self.database_id},
            "properties": properties,
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.BASE_URL}/pages",
                headers=self.headers,
                json=payload,
            )
            response.raise_for_status()
            return response.json()

    async def create_expense(
        self,
        database_id: str,
        date_str: str,
        invoice: str,
        code: str,
        supplier: str,
        description: str,
        amount: float,
        payment_method: str,
        customer: str,
        receipt_path: str | None = None,
        receipt_data_json: str | None = None,
    ) -> dict:
        """Create a new expense entry in the expenses Notion database."""
        properties = {
            "Name": {
                "title": [{"text": {"content": f"{date_str} - {supplier}"}}]
            },
            "date": {
                "date": {"start": date_str}
            },
            "invoice": {
                "rich_text": [{"text": {"content": invoice or ""}}]
            },
            "code": {
                "rich_text": [{"text": {"content": code}}]
            },
            "supplier": {
                "rich_text": [{"text": {"content": supplier}}]
            },
            "description": {
                "rich_text": [{"text": {"content": description}}]
            },
            "amount": {
                "number": amount
            },
            "payment method": {
                "select": {"name": payment_method}
            },
            "Customer": {
                "select": {"name": customer}
            },
        }

        if receipt_path:
            properties["Receipt image URL"] = {
                "url": receipt_path
            }
        if receipt_data_json:
            properties["Reciept data JSON"] = {
                "rich_text": [{"text": {"content": receipt_data_json[:2000]}}]
            }

        payload = {
            "parent": {"database_id": database_id},
            "properties": properties,
        }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.BASE_URL}/pages",
                headers=self.headers,
                json=payload,
            )
            response.raise_for_status()
            return response.json()

    async def query_expenses(
        self,
        database_id: str,
        customer: str | None = None,
        start_date: str | None = None,
        end_date: str | None = None,
    ) -> list[dict]:
        """Query expenses from Notion, optionally filtered by customer and date range."""
        filters = []
        if customer:
            filters.append({
                "property": "Customer",
                "select": {"equals": customer}
            })
        if start_date:
            filters.append({
                "property": "date",
                "date": {"on_or_after": start_date}
            })
        if end_date:
            filters.append({
                "property": "date",
                "date": {"on_or_before": end_date}
            })

        body: dict = {"sorts": [{"property": "date", "direction": "ascending"}]}
        if len(filters) == 1:
            body["filter"] = filters[0]
        elif len(filters) > 1:
            body["filter"] = {"and": filters}

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.BASE_URL}/databases/{database_id}/query",
                headers=self.headers,
                json=body,
            )
            response.raise_for_status()
            return response.json().get("results", [])

    async def query_trips(
        self,
        customer: str | None = None,
    ) -> list[dict]:
        """Query trips from the trips Notion database."""
        body: dict = {}
        if customer:
            body["filter"] = {
                "property": "To",
                "rich_text": {"equals": customer}
            }

        async with httpx.AsyncClient(timeout=30) as client:
            response = await client.post(
                f"{self.BASE_URL}/databases/{self.database_id}/query",
                headers=self.headers,
                json=body,
            )
            response.raise_for_status()
            return response.json().get("results", [])
