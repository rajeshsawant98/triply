"""AI service — intent extraction, itinerary generation, refinement."""
import json
from collections.abc import AsyncGenerator

from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.trip import PlanRequestSchema, RefineRequestSchema, TripRequestSchema
from app.services.llm.base import LLMClient

INTENT_SYSTEM_PROMPT = """You are a travel planning assistant. Extract a structured trip request from the user's prompt.
Return ONLY valid JSON matching this schema:
{
  "destination": "string",
  "numDays": number,
  "budget": number | null,
  "budgetLabel": "budget" | "moderate" | "premium" | null,
  "interests": ["string"],
  "mustVisit": ["string"],
  "exclusions": ["string"],
  "transportMode": "transit" | "car" | "walking" | "mixed" | null,
  "dietaryPreferences": ["string"],
  "travelPace": "relaxed" | "balanced" | "packed" | null,
  "groupType": "solo" | "couple" | "friends" | "family" | null
}"""

ITINERARY_SYSTEM_PROMPT = """You are a professional travel planner. Generate a feasible day-by-day itinerary from the provided POI candidates.
- Respect opening hours and travel time between places
- Group geographically close places on the same day
- Balance cost per day within the daily budget envelope
- Include breakfast, lunch, and dinner slots
- For each activity write a 1-sentence whyRecommended explanation
Return ONLY valid JSON matching the Itinerary schema provided."""

REFINEMENT_SYSTEM_PROMPT = """You are a travel planning assistant refining an existing itinerary.
The user wants to change specific aspects. Return ONLY the changed days as a JSON array of ItineraryDay objects.
Do not return unchanged days. Preserve activity IDs where possible."""


async def extract_trip_intent(
    raw_prompt: str,
    preferences: dict | None,
    llm: LLMClient,
    max_retries: int = 2,
) -> dict:
    user_content = f"Trip prompt: {raw_prompt}"
    if preferences:
        user_content += f"\nUser preferences: {json.dumps(preferences)}"

    for attempt in range(max_retries + 1):
        raw = await llm.complete(INTENT_SYSTEM_PROMPT, user_content)
        try:
            return json.loads(raw)
        except json.JSONDecodeError:
            if attempt == max_retries:
                raise ValueError(f"LLM failed to return valid JSON after {max_retries + 1} attempts")

    raise ValueError("Intent extraction failed")  # unreachable, satisfies type checker


async def stream_itinerary(
    request: TripRequestSchema,
    preferences: dict | None,
    llm: LLMClient,
    db: AsyncSession,
) -> AsyncGenerator[str, None]:
    """Stream itinerary day-by-day via SSE."""
    from app.services.poi_service import search_pois

    # Step 1: retrieve POIs
    pois = await search_pois(request.destination, None, 40, db)

    user_content = json.dumps({
        "tripRequest": request.model_dump(),
        "candidatePOIs": pois[:40],
    })

    # Step 2: stream itinerary generation
    buffer = ""
    async for chunk in llm.stream(ITINERARY_SYSTEM_PROMPT, user_content):
        buffer += chunk
        # Try to emit complete day objects as they become available
        # SSE format: "data: <json>\n\n"
        yield f"data: {chunk}\n\n"

    yield "data: [DONE]\n\n"


async def refine_itinerary(
    body: RefineRequestSchema,
    llm: LLMClient,
    db: AsyncSession,
    max_retries: int = 2,
) -> list[dict]:
    user_content = json.dumps({
        "history": body.history,
        "currentItinerary": body.current_itinerary,
        "userMessage": body.user_message,
    })

    for attempt in range(max_retries + 1):
        raw = await llm.complete(REFINEMENT_SYSTEM_PROMPT, user_content)
        try:
            result = json.loads(raw)
            if isinstance(result, list):
                return result
            raise ValueError("Expected a list of changed days")
        except (json.JSONDecodeError, ValueError):
            if attempt == max_retries:
                raise
    return []
