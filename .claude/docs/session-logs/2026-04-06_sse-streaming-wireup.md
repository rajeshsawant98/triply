# Session: SSE Streaming End-to-End Wireup
**Date:** 2026-04-06

## What was worked on
Wired the full itinerary generation flow from the frontend prompt box through the backend LLM pipeline to the Generating page, ending with a redirect to `/itinerary/:id`.

## Decisions made

### Single LLM call instead of two
Originally `stream_itinerary` called `extract_trip_intent` (full Claude round-trip) then called the LLM again for itinerary generation. Two Opus calls = 2-3 min wait. Replaced with a single Sonnet call that infers destination/numDays from `rawPrompt` directly in the itinerary system prompt. Cuts latency to ~20-40s.

### Model: Sonnet not Opus
Changed `claude-opus-4-6` → `claude-sonnet-4-6` in `claude.py`. Opus is unnecessary for structured JSON generation; Sonnet is faster and cheaper.

### max_tokens: 8192 → 16000
A 10-day itinerary hit the 8192 token hard limit, producing truncated JSON at ~25K chars. Increased to 16000. A 5-day trip uses ~6K tokens; 10-day ~12K.

### SSE protocol: meta event + day events
Backend emits:
1. `data: {"_type":"meta", "id":..., "destination":..., ...}\n\n` — itinerary skeleton
2. One `data: {dayNumber:1, ...}\n\n` per day
3. `data: [DONE]\n\n`

Frontend `plannerApi.ts` dispatches `onMeta` vs `onDay` based on `_type` field.

### React StrictMode double-fire
In dev, StrictMode mounts → unmounts → remounts components. A `started.current` guard was preventing the stream from restarting after StrictMode's forced unmount aborted the first fetch. Removed the guard — cleanup in `useSSEStream`'s `useEffect` correctly aborts on unmount and `start()` restarts on re-mount.

### Route fix
`navigate("/itinerary")` → `navigate(\`/itinerary/${id}\`)` — the route is `/itinerary/:tripId`.

### Markdown stripping
Claude consistently wraps JSON responses in \`\`\`json...\`\`\` fences even when told not to. Added stripping in both `extract_trip_intent` and `stream_itinerary`.

### Truncation recovery
Added regex-based salvage of complete day objects from truncated JSON responses (fallback if max_tokens is still hit for very long trips).

### Google Places query
When no explicit destination is given, `raw_prompt` is passed directly to the Places text search. Google Places handles natural language well (tested: works).

## Files changed
- `triply-backend/main.py` — added `logging.basicConfig`
- `triply-backend/app/services/ai_service.py` — single LLM call, logging, markdown strip, truncation recovery
- `triply-backend/app/services/llm/claude.py` — Sonnet model, max_tokens=16000
- `triply-backend/app/schemas/trip.py` — `destination` and `num_days` now optional
- `triply-shared/api/plannerApi.ts` — `ItineraryMeta` type, `onMeta` callback, snake_case body fields
- `triply-frontend/src/hooks/useSSEStream.ts` — new hook (stream → store → navigate)
- `triply-frontend/src/pages/Generating.tsx` — uses hook, shows live day cards, removed StrictMode guard

## Status
The pipeline is working end-to-end. Backend logs confirm:
- POST /plan hits → POIs fetched → LLM called → days emitted → [DONE]
- Frontend navigates to `/itinerary/:id` on stream complete

**Not yet verified:** whether `ItineraryPage.tsx` renders correctly from the store after navigation (haven't seen a successful full flow screenshot yet due to the route bug being the last known issue).

## Next steps to resume
1. Confirm itinerary renders correctly at `/itinerary/:id` after navigation
2. Wire **"Save journey"** → `createTrip` in `ItineraryPage.tsx`
3. Wire **"Start trip"** → `activateTrip` in `ItineraryPage.tsx`
4. Wire Wallet screens with real API (`getBudgetSummary`, `logExpense`, `sendWalletMessage`)
5. Wire conversational refinement panel (`refineTrip` + `patchDays`)
