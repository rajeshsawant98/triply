"""Scan & Advisor service — receipt/menu analysis via vision LLM."""
import json
import uuid

from sqlalchemy.ext.asyncio import AsyncSession

from app.models.scan import ScanUpload
from app.services.llm.base import LLMClient

RECEIPT_SYSTEM_PROMPT = """You are a travel expense advisor. Analyse this receipt for a traveler.
Extract all line items. Explain any unfamiliar charges in plain English with local context.
Flag anything unusual or excessive.
Return ONLY valid JSON:
{
  "items": [{"name": string, "amount": number, "currency": string}],
  "unknownCharges": [{"name": string, "amount": number, "explanation": string}],
  "flags": [{"description": string, "severity": "info"|"warning"|"error"}],
  "total": number,
  "currency": string
}"""

MENU_SYSTEM_PROMPT = """You are a multilingual menu advisor.
The user has these dietary restrictions: {dietary_preferences}.
Translate this menu to English. For each dish: provide a plain English description and key ingredients.
Mark each dish as SAFE, CHECK, or AVOID based on the user's restrictions. Flag hidden allergens where possible.
Return ONLY valid JSON:
{
  "detectedLanguage": string,
  "sections": [{"name": string, "dishes": [{"originalName": string, "translatedName": string, "description": string, "price": number|null, "dietaryStatus": "safe"|"check"|"avoid", "dietaryNote": string|null}]}]
}"""

CLASSIFY_PROMPT = """Look at this document and classify it. Return ONLY one of: "receipt", "menu", "both"."""


async def process_scan(
    trip_id: uuid.UUID,
    file_name: str,
    mime_type: str,
    contents: bytes,
    llm: LLMClient,
    db: AsyncSession,
) -> ScanUpload:
    file_type = "pdf" if mime_type == "application/pdf" else "image"

    upload = ScanUpload(
        trip_id=trip_id,
        file_type=file_type,
        mime_type=mime_type,
        original_file_name=file_name,
    )
    db.add(upload)
    await db.flush()

    # Extract text from PDF, otherwise encode image
    if file_type == "pdf":
        text_content = _extract_pdf_text(contents)
        doc_description = f"Document text:\n{text_content}"
    else:
        import base64
        encoded = base64.b64encode(contents).decode()
        doc_description = f"[Image data base64: {encoded[:100]}...]"

    # Classify document type
    doc_type = (await llm.complete(CLASSIFY_PROMPT, doc_description)).strip().lower()
    if doc_type not in ("receipt", "menu", "both"):
        doc_type = "receipt"

    result: dict = {"type": doc_type}

    if doc_type in ("receipt", "both"):
        raw = await llm.complete(RECEIPT_SYSTEM_PROMPT, doc_description)
        try:
            result["receipt"] = json.loads(raw)
        except json.JSONDecodeError:
            result["receipt"] = {"error": "Failed to parse receipt"}

    if doc_type in ("menu", "both"):
        # dietary preferences would come from user profile in a real request
        prompt = MENU_SYSTEM_PROMPT.replace("{dietary_preferences}", "none specified")
        raw = await llm.complete(prompt, doc_description)
        try:
            result["menu"] = json.loads(raw)
        except json.JSONDecodeError:
            result["menu"] = {"error": "Failed to parse menu"}

    upload.result = result
    await db.commit()
    await db.refresh(upload)
    return upload


def _extract_pdf_text(contents: bytes) -> str:
    try:
        import io
        import pdfplumber

        with pdfplumber.open(io.BytesIO(contents)) as pdf:
            pages = pdf.pages[:10]  # cap at 10 pages
            return "\n\n".join(page.extract_text() or "" for page in pages)
    except Exception as exc:
        return f"[PDF text extraction failed: {exc}]"
