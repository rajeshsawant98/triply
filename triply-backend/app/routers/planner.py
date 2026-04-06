from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import db_dep, llm_dep
from app.schemas.trip import PlanRequestSchema, RefineRequestSchema
from app.services.llm.base import LLMClient

router = APIRouter()


@router.post("/plan")
async def plan_trip(
    body: PlanRequestSchema,
    db: AsyncSession = Depends(db_dep),
    llm: LLMClient = Depends(llm_dep),
) -> StreamingResponse:
    """Generate a day-by-day itinerary, streamed via SSE."""
    from app.services.ai_service import stream_itinerary

    return StreamingResponse(
        stream_itinerary(body.request, body.preferences, llm, db),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "X-Accel-Buffering": "no",
        },
    )


@router.post("/refine")
async def refine_trip(
    body: RefineRequestSchema,
    db: AsyncSession = Depends(db_dep),
    llm: LLMClient = Depends(llm_dep),
) -> list[dict]:
    """Refine an existing itinerary. Returns only changed days (delta)."""
    from app.services.ai_service import refine_itinerary

    changed_days = await refine_itinerary(body, llm, db)
    return changed_days
