import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.deps import db_dep, llm_dep
from app.services.llm.base import LLMClient

router = APIRouter()

MAX_SCAN_SIZE_BYTES = 10 * 1024 * 1024  # 10MB
ACCEPTED_MIME_TYPES = {"image/jpeg", "image/png", "image/heic", "application/pdf"}


@router.get("/{trip_id}/summary")
async def get_budget_summary(trip_id: uuid.UUID, db: AsyncSession = Depends(db_dep)):
    from app.services.wallet_service import get_budget_summary
    summary = await get_budget_summary(trip_id, db)
    if summary is None:
        raise HTTPException(status_code=404, detail="No budget found for this trip")
    return summary


@router.post("/{trip_id}/expenses", status_code=201)
async def log_expense(trip_id: uuid.UUID, body: dict, db: AsyncSession = Depends(db_dep)):
    from app.services.wallet_service import log_expense
    return await log_expense(trip_id, body, db)


@router.post("/{trip_id}/chat")
async def wallet_chat(
    trip_id: uuid.UUID,
    body: dict,
    db: AsyncSession = Depends(db_dep),
    llm: LLMClient = Depends(llm_dep),
):
    from app.services.wallet_service import handle_wallet_chat
    return await handle_wallet_chat(trip_id, body, llm, db)


@router.post("/{trip_id}/scan", status_code=201)
async def upload_scan(
    trip_id: uuid.UUID,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(db_dep),
    llm: LLMClient = Depends(llm_dep),
):
    if file.content_type not in ACCEPTED_MIME_TYPES:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported file type: {file.content_type}. Accepted: JPEG, PNG, HEIC, PDF.",
        )

    contents = await file.read()
    if len(contents) > MAX_SCAN_SIZE_BYTES:
        raise HTTPException(status_code=413, detail="File exceeds 10MB limit.")

    from app.services.scan_service import process_scan
    return await process_scan(trip_id, file.filename or "upload", file.content_type, contents, llm, db)
