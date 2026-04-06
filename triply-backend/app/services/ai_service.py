"""AI service — intent extraction, itinerary generation, refinement."""
import json
import logging
import uuid
from collections.abc import AsyncGenerator
from datetime import UTC, datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.schemas.trip import ItineraryDaySchema, RefineRequestSchema, TripRequestSchema
from app.services.llm.base import LLMClient

log = logging.getLogger(__name__)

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

ITINERARY_SYSTEM_PROMPT = """You are a professional travel planner. Read the user's rawPrompt to determine destination and number of days, then generate a feasible day-by-day itinerary using only the provided POI candidates.
Rules:
- Infer destination and num_days from rawPrompt
- Only schedule places that appear in candidatePOIs — never invent places
- Group geographically close places on the same day
- Balance cost per day within the budget from rawPrompt
- Include breakfast, lunch, and dinner slots
- For each activity write a 1-sentence why_recommended explanation

Return ONLY valid JSON (no markdown, no explanation) with this exact structure:
{
  "destination": "string (city name inferred from rawPrompt)",
  "num_days": number,
  "summary": "string (2-3 sentence overview)",
  "days": [
    {
      "day_number": 1,
      "date": null,
      "theme": "string",
      "activities": [
        {
          "id": "act_1",
          "place_id": "string or null",
          "name": "string",
          "category": "string",
          "start_time": "HH:MM",
          "end_time": "HH:MM",
          "duration_minutes": number,
          "estimated_cost": number,
          "address": "string",
          "lat": number,
          "lng": number,
          "why_recommended": "string",
          "google_maps_url": null
        }
      ],
      "total_cost": number,
      "total_distance_km": number,
      "notes": null
    }
  ]
}"""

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
        stripped = raw.strip()
        if stripped.startswith("```"):
            lines = stripped.splitlines()
            stripped = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])
        try:
            return json.loads(stripped)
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
    """Retrieve POIs then generate itinerary in a single LLM call, streaming days via SSE."""
    from app.services.poi_service import search_pois

    log.info("[plan] START prompt=%r", request.raw_prompt[:80])

    destination = request.destination or request.raw_prompt
    num_days = request.num_days

    # Step 1: retrieve POI candidates
    log.info("[plan] fetching POIs for %r", destination[:60])
    pois = await search_pois(destination, None, 40, db)
    log.info("[plan] got %d POIs", len(pois))

    user_content = json.dumps({
        "rawPrompt": request.raw_prompt,
        "preferences": preferences or {},
        "candidatePOIs": pois[:40],
    })

    # Step 2: collect full LLM response
    log.info("[plan] calling LLM (streaming)…")
    raw_response = ""
    async for chunk in llm.stream(ITINERARY_SYSTEM_PROMPT, user_content):
        raw_response += chunk
    log.info("[plan] LLM done, response length=%d chars", len(raw_response))

    # Step 3: strip markdown fences
    stripped = raw_response.strip()
    if stripped.startswith("```"):
        lines = stripped.splitlines()
        stripped = "\n".join(lines[1:-1] if lines[-1].strip() == "```" else lines[1:])

    # Step 4: parse — with truncation recovery
    data: dict = {}
    try:
        data = json.loads(stripped)
    except json.JSONDecodeError as exc:
        log.warning("[plan] JSON parse failed (%s) — attempting truncation recovery", exc)
        # Try to salvage complete day objects from a truncated response.
        # Find the last complete "}" that closes a day block inside the "days" array.
        days_start = stripped.find('"days"')
        if days_start != -1:
            import re
            # Grab all complete {...} blocks inside the days array
            day_blocks = re.findall(r'\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}', stripped[days_start:])
            salvaged = []
            for block in day_blocks:
                try:
                    obj = json.loads(block)
                    if "day_number" in obj:
                        salvaged.append(obj)
                except json.JSONDecodeError:
                    continue
            if salvaged:
                log.warning("[plan] salvaged %d day(s) from truncated response", len(salvaged))
                data = {"days": salvaged, "destination": destination, "num_days": num_days, "summary": ""}
            else:
                log.error("[plan] truncation recovery failed — no complete days found")
                yield "data: {\"error\": \"Itinerary generation was cut off and could not be recovered\"}\n\n"
                yield "data: [DONE]\n\n"
                return
        else:
            log.error("[plan] JSON parse failed with no days key: %s", exc)
            yield "data: {\"error\": \"Invalid response from LLM\"}\n\n"
            yield "data: [DONE]\n\n"
            return

    days_raw: list[dict] = data.get("days", [])
    summary: str = data.get("summary", "")
    destination = data.get("destination", destination)
    num_days = int(data.get("num_days", len(days_raw) or num_days))
    itinerary_id = str(uuid.uuid4())

    log.info("[plan] parsed OK — destination=%r num_days=%d days=%d", destination, num_days, len(days_raw))

    # Step 5: emit metadata event
    meta = {
        "_type": "meta",
        "id": itinerary_id,
        "destination": destination,
        "numDays": num_days,
        "summary": summary,
        "generatedAt": datetime.now(UTC).isoformat(),
        "version": 1,
        "totalEstimatedCost": sum(d.get("total_cost", 0) for d in days_raw),
    }
    yield f"data: {json.dumps(meta)}\n\n"
    log.info("[plan] emitted meta event")

    # Step 6: validate and emit each day
    emitted = 0
    for i, day_raw in enumerate(days_raw):
        try:
            day = ItineraryDaySchema.model_validate(day_raw)
            day_out = {
                "dayNumber": day.day_number,
                "date": day.date,
                "theme": day.theme,
                "activities": [
                    {
                        "id": a.id,
                        "placeId": a.place_id,
                        "name": a.name,
                        "category": a.category,
                        "startTime": a.start_time,
                        "endTime": a.end_time,
                        "durationMinutes": a.duration_minutes,
                        "estimatedCost": a.estimated_cost,
                        "address": a.address,
                        "lat": a.lat,
                        "lng": a.lng,
                        "whyRecommended": a.why_recommended,
                        "googleMapsUrl": a.google_maps_url,
                    }
                    for a in day.activities
                ],
                "totalCost": day.total_cost,
                "totalDistanceKm": day.total_distance_km,
                "notes": day.notes,
            }
            yield f"data: {json.dumps(day_out)}\n\n"
            emitted += 1
            log.info("[plan] emitted day %d (%d activities)", day.day_number, len(day.activities))
        except Exception as exc:
            log.warning("[plan] skipping day %d — validation error: %s", i + 1, exc)
            continue

    yield "data: [DONE]\n\n"
    log.info("[plan] DONE — emitted %d/%d days", emitted, len(days_raw))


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
