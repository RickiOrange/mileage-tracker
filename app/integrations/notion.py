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
