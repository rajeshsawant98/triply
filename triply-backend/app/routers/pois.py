from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import db_dep

router = APIRouter()


@router.get("/")
async def search_pois(
    destination: str = Query(...),
    category: str | None = Query(None),
    limit: int = Query(default=40, le=60),
    db: AsyncSession = Depends(db_dep),
):
    from app.services.poi_service import search_pois
    return await search_pois(destination, category, limit, db)
