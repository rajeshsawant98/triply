# Triply — Initial Architecture Plan

## System Overview

Triply is a monorepo with four packages:

```
triply/
├── triply-backend/    FastAPI + PostgreSQL + AI layer (Python)
├── triply-frontend/   React + Vite web app (TypeScript)
├── triply-mobile/     React Native + Expo mobile app (TypeScript)
├── triply-shared/     Shared types + API service functions (TypeScript)
├── docker-compose.yml
└── Makefile
```

The backend is the only stateful service. Web and mobile are thin clients that consume the same REST + SSE API. `triply-shared` is the contract layer — no type definitions exist outside it.

---

## Key Technical Decisions

### 1. LLM never invents places
The single most important reliability rule. The LLM only schedules from POIs retrieved by Google Places API. It cannot hallucinate a place that doesn't exist because it is only shown real candidates.

### 2. Model-agnostic AI layer
`LLMClient` is a Python Protocol:
```python
class LLMClient(Protocol):
    async def complete(self, system: str, user: str) -> str: ...
    async def stream(self, system: str, user: str) -> AsyncIterator[str]: ...
```
Implementations: `ClaudeClient`, `GeminiClient`, `OpenAIClient`.
Active provider: `LLM_PROVIDER=claude|gemini|openai` env var.
This means any LLM can be swapped without touching business logic.

### 3. SSE streaming for itinerary generation
Backend streams JSON chunks via Server-Sent Events. Frontend renders day cards as they arrive — users see Day 1 within ~3 seconds. Mobile uses `fetch` with a streaming reader (same protocol, no EventSource needed).

### 4. Delta refinement
`POST /refine` returns only the changed `ItineraryDay[]`, not the full `Itinerary`. This keeps LLM token costs low and preserves the user's implicit approval of unchanged days. Frontend patches the store in-place.

### 5. Wallet uses LLM tool use
Free-form expense logging ("just paid €45 for lunch") is handled by sending the user message to the LLM with four tools available: `log_expense`, `get_budget_summary`, `benchmark_price`, `generate_replan`. The LLM decides which tool(s) to call. This avoids brittle regex parsing.

### 6. triply-shared as single contract
Web and mobile import types and API service functions from `triply-shared`. A type change in `Itinerary` is fixed once. API service functions (`plannerApi.ts`, `tripApi.ts`, `walletApi.ts`) are written once and shared.

### 7. No auth for MVP
User identity is not required. Trips are stored server-side but there is no user account. Preferences are client-side only (localStorage / AsyncStorage). Trip IDs are UUIDs — share the URL to share the trip.

---

## Directory Structure

### `triply-backend/app/`
```
core/
  config.py        — pydantic-settings, reads all env vars
  database.py      — async SQLAlchemy engine + get_db dependency
  cache.py         — Redis client + helpers
  deps.py          — FastAPI dependency injection (db, cache, llm client)

models/            — SQLAlchemy ORM models (Trip, Itinerary, Activity, POI, Expense, ...)
schemas/           — Pydantic v2 schemas (request/response validation + LLM output validation)
routers/           — FastAPI route handlers (thin: validate, call service, return)
  planner.py       — POST /plan, POST /refine
  trips.py         — CRUD for trips
  wallet.py        — POST /wallet/log, POST /wallet/scan, GET /wallet/{id}/summary
  pois.py          — GET /pois (cached)

services/          — Business logic lives here
  ai_service.py    — intent extraction, itinerary generation, refinement
  poi_service.py   — Google Places calls, geo filtering, ranking
  trip_service.py  — trip CRUD + status transitions
  wallet_service.py — expense logging, budget tracking, tool use orchestration
  scan_service.py  — receipt/menu analysis, PDF extraction
  llm/
    base.py        — LLMClient protocol
    claude.py
    gemini.py
    openai.py
    factory.py     — returns correct client from LLM_PROVIDER env var
```

### `triply-frontend/src/`
```
components/
  planner/         — PromptInput, ExampleChips, StructuredFormPanel
  itinerary/       — ItineraryView, DayCard, ActivityCard, LogActualButton
  map/             — MapView, DayMarkers
  chat/            — ChatPanel, RefinementChips
  wallet/          — WalletTab, BudgetSummaryCard, CategoryBreakdown, ExpenseChat
  scan/            — ScanUploadSheet, ScanResultCard
  trips/           — TripList, TripCard
pages/
  Home.tsx
  ItineraryPage.tsx
  MyTrips.tsx
  Preferences.tsx
stores/
  itineraryStore.ts    — current itinerary, streaming state
  chatStore.ts         — chat history
  walletStore.ts       — budget summary, expenses, wallet chat
  preferencesStore.ts  — user preferences (synced to localStorage)
hooks/
  useSSEStream.ts      — EventSource wrapper for itinerary streaming
  useTripQuery.ts      — TanStack Query wrappers
lib/
  api.ts               — Axios instance (base URL from env)
```

### `triply-mobile/app/`
```
(tabs)/
  index.tsx            — Home: prompt input + recent trips
  trips.tsx            — My Trips tab
  preferences.tsx      — Preferences tab
itinerary/
  [id].tsx             — Itinerary view (day tabs, activity cards)
  [id]/wallet.tsx      — Wallet tab
  [id]/map.tsx         — Full-screen map
```

### `triply-shared/`
```
types/
  trip.ts              — TripRequest, Activity, ItineraryDay, Itinerary
  poi.ts               — POI
  session.ts           — ChatTurn, PlanningSession
  wallet.ts            — TripBudget, Expense, WalletChatTurn
  scan.ts              — ScanUpload, ScanResult
  index.ts             — barrel export
api/
  plannerApi.ts        — planTrip (SSE), refineTrip
  tripApi.ts           — CRUD + activateTrip
  walletApi.ts         — logExpense, getSummary, sendWalletMessage, uploadScan
constants/
  prompts.ts           — example prompts
  refinements.ts       — quick-action chip labels
  categories.ts        — budget categories, interest tags
```

---

## Data Models (PostgreSQL)

### `trips`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| destination | TEXT | |
| num_days | INT | |
| total_estimated_cost | DECIMAL | |
| status | ENUM | planning / active / completed |
| itinerary_id | UUID FK | |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `itineraries`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| trip_id | UUID FK | |
| days | JSONB | serialized ItineraryDay[] |
| summary | TEXT | |
| version | INT | incremented on each refinement |
| generated_at | TIMESTAMPTZ | |

### `planning_sessions`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| trip_id | UUID FK | |
| turns | JSONB | ChatTurn[] |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `trip_budgets`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| trip_id | UUID FK UNIQUE | one per trip |
| total_budget | DECIMAL | |
| currency | TEXT | |
| allocations | JSONB | {food, transport, accommodation, activities, shopping, buffer} |
| total_spent | DECIMAL | running total |
| alert_fired | BOOLEAN | prevents double-firing proactive alert |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

### `expenses`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| trip_id | UUID FK | |
| amount | DECIMAL | |
| currency | TEXT | |
| category | ENUM | food/transport/accommodation/activities/shopping/other |
| description | TEXT | |
| activity_id | UUID nullable | set if logged via quick-add |
| planned_amount | DECIMAL nullable | copied from activity if activity_id set |
| flagged | BOOLEAN | AI detected above local average |
| flag_reason | TEXT nullable | |
| logged_at | TIMESTAMPTZ | |

### `scan_uploads`
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| trip_id | UUID FK | |
| file_type | ENUM | image / pdf |
| mime_type | TEXT | |
| original_file_name | TEXT | |
| result | JSONB nullable | ScanResult, null until processed |
| uploaded_at | TIMESTAMPTZ | |

### `pois` (cache table)
| Column | Type | Notes |
|--------|------|-------|
| id | UUID PK | |
| place_id | TEXT UNIQUE | Google Places place_id |
| name | TEXT | |
| category | TEXT | |
| lat | DECIMAL | |
| lng | DECIMAL | PostGIS point also stored |
| rating | DECIMAL nullable | |
| price_level | INT nullable | 0–4 |
| opening_hours | JSONB nullable | |
| cached_at | TIMESTAMPTZ | Redis TTL + DB cache |
| embedding | vector(1536) nullable | pgvector, for semantic POI search |

---

## Risks and Open Questions

1. **SSE on mobile**: React Native's `fetch` supports streaming but the implementation is finicky. The `useSSEStream` hook needs careful testing on both iOS and Android.

2. **pgvector / PostGIS setup**: The Docker postgres container must load both extensions before Alembic runs. The init script in `docker-compose.yml` must enable `CREATE EXTENSION IF NOT EXISTS postgis; CREATE EXTENSION IF NOT EXISTS vector;`.

3. **Google Places API costs**: Each `/plan` call retrieves 20–60 POIs. At scale this is expensive. Redis caching of POI results (keyed by destination + category + radius) is critical from day one.

4. **LLM output validation retry**: Two retries on Pydantic failure. If both fail, the endpoint returns a 422 with a user-friendly message. The AI service should log the raw LLM output on failure for debugging.

5. **PDF file handling**: `pdfplumber` must be in requirements.txt. Max 10MB enforced at the FastAPI route level (not just Pydantic). Vision models have context limits — for large PDFs, truncate to first 10 pages.

6. **triply-shared as npm package**: For local dev, web and mobile reference it via `"triply-shared": "file:../triply-shared"` in package.json. For production builds (EAS), this needs careful path resolution.

7. **No auth for MVP**: Trip IDs are UUIDs, which provides security through obscurity. If the project grows, adding auth is the first post-MVP priority.
