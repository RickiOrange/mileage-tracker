import platform
from datetime import datetime
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.config import settings
from app.integrations.notion import NotionClient

router = APIRouter(prefix="/api", tags=["trips"])


class TripRequest(BaseModel):
    to: str
    purpose: str
    starting_mileage: float
    ending_mileage: float
    from_location: str | None = None
    vehicle: str | None = None
    cost_per_km: float | None = None
    date: str | None = None
    is_test: bool = False


class TripResponse(BaseModel):
    success: bool
    message: str
    distance_km: float | None = None


@router.post("/trips", response_model=TripResponse)
async def create_trip(trip: TripRequest):
    """Create a new trip entry in Notion."""
    day_fmt = "%#d" if platform.system() == "Windows" else "%-d"
    date_str = trip.date or datetime.now().strftime(f"%b {day_fmt}, %Y")
    from_location = trip.from_location or settings.default_from
    vehicle = trip.vehicle or settings.default_vehicle
    cost_per_km = trip.cost_per_km or settings.default_cost_per_km

    if trip.ending_mileage <= trip.starting_mileage:
        raise HTTPException(
            status_code=400,
            detail="Ending mileage must be greater than starting mileage",
        )

    distance = trip.ending_mileage - trip.starting_mileage

    if trip.is_test:
        return TripResponse(
            success=True,
            message=f"TEST — Trip logged: {distance:.0f} km to {trip.to} (not saved)",
            distance_km=distance,
        )

    notion = NotionClient(settings.notion_api_key, settings.notion_database_id)

    try:
        await notion.create_trip(
            date_str=date_str,
            from_location=from_location,
            to_location=trip.to,
            purpose=trip.purpose,
            vehicle=vehicle,
            starting_mileage=trip.starting_mileage,
            ending_mileage=trip.ending_mileage,
            cost_per_km=cost_per_km,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to save to Notion: {e}")

    return TripResponse(
        success=True,
        message=f"Trip logged: {distance:.0f} km to {trip.to}",
        distance_km=distance,
    )
