"""Trip service — CRUD and status transitions."""
import uuid

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.trip import Trip, Itinerary
from app.services.llm.base import LLMClient


async def get_all_trips(db: AsyncSession) -> list[Trip]:
    result = await db.execute(select(Trip).order_by(Trip.created_at.desc()))
    return list(result.scalars().all())


async def save_trip(payload: dict, db: AsyncSession) -> Trip:
    itinerary_data = payload.pop("itinerary", None)

    trip = Trip(
        destination=payload["destination"],
        num_days=payload["numDays"],
        total_estimated_cost=payload.get("totalEstimatedCost", 0),
    )
    db.add(trip)
    await db.flush()

    if itinerary_data:
        itinerary = Itinerary(
            trip_id=trip.id,
            days=itinerary_data.get("days", []),
            summary=itinerary_data.get("summary", ""),
        )
        db.add(itinerary)
        await db.flush()
        trip.itinerary_id = itinerary.id

    await db.commit()
    await db.refresh(trip)
    return trip


async def get_trip_by_id(trip_id: uuid.UUID, db: AsyncSession) -> dict | None:
    trip = await db.get(Trip, trip_id)
    if trip is None:
        return None

    itinerary = None
    if trip.itinerary_id:
        itinerary = await db.get(Itinerary, trip.itinerary_id)

    return {"trip": trip, "itinerary": itinerary}


async def delete_trip_by_id(trip_id: uuid.UUID, db: AsyncSession) -> bool:
    trip = await db.get(Trip, trip_id)
    if trip is None:
        return False
    await db.delete(trip)
    await db.commit()
    return True


async def activate_trip_by_id(
    trip_id: uuid.UUID,
    llm: LLMClient,
    db: AsyncSession,
) -> Trip | None:
    trip = await db.get(Trip, trip_id)
    if trip is None:
        return None

    trip.status = "active"

    # Auto-generate budget allocation
    from app.services.wallet_service import create_budget_for_trip
    await create_budget_for_trip(trip, llm, db)

    await db.commit()
    await db.refresh(trip)
    return trip
