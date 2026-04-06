import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import db_dep, llm_dep
from app.schemas.trip import TripResponseSchema, GetTripResponseSchema
from app.services.llm.base import LLMClient

router = APIRouter()


@router.get("/", response_model=list[TripResponseSchema])
async def list_trips(db: AsyncSession = Depends(db_dep)) -> list:
    from app.services.trip_service import get_all_trips
    return await get_all_trips(db)


@router.post("/", response_model=TripResponseSchema, status_code=201)
async def create_trip(body: dict, db: AsyncSession = Depends(db_dep)):
    from app.services.trip_service import save_trip
    return await save_trip(body, db)


@router.get("/{trip_id}", response_model=GetTripResponseSchema)
async def get_trip(trip_id: uuid.UUID, db: AsyncSession = Depends(db_dep)):
    from app.services.trip_service import get_trip_by_id
    result = await get_trip_by_id(trip_id, db)
    if result is None:
        raise HTTPException(status_code=404, detail="Trip not found")
    return result


@router.delete("/{trip_id}", status_code=204)
async def delete_trip(trip_id: uuid.UUID, db: AsyncSession = Depends(db_dep)) -> None:
    from app.services.trip_service import delete_trip_by_id
    deleted = await delete_trip_by_id(trip_id, db)
    if not deleted:
        raise HTTPException(status_code=404, detail="Trip not found")


@router.post("/{trip_id}/activate", response_model=TripResponseSchema)
async def activate_trip(
    trip_id: uuid.UUID,
    db: AsyncSession = Depends(db_dep),
    llm: LLMClient = Depends(llm_dep),
):
    from app.services.trip_service import activate_trip_by_id
    trip = await activate_trip_by_id(trip_id, llm, db)
    if trip is None:
        raise HTTPException(status_code=404, detail="Trip not found")
    return trip
