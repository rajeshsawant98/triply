# Session Log — 2026-04-05 — Initial Scaffold

## What was worked on

Full project bootstrap from PRD. Ran `/bootstrap` and `/setup` to configure the harness, then scaffolded all four packages and got the backend running with a working database migration.

## Decisions made

### Stack confirmed from PRD
- Backend: FastAPI + Python 3.11, SQLAlchemy 2.0 async, Alembic, PostgreSQL 15 + PostGIS + pgvector, Redis
- Web: React 18 + Vite + TypeScript, Tailwind CSS, TanStack Query, Zustand, React Router v6
- Mobile: React Native + Expo managed workflow, Expo Router, NativeWind, Gluestack UI
- Shared: `triply-shared` TypeScript package with all types + API service functions

### Circular FK resolved with `use_alter=True`
`trips.itinerary_id → itineraries` and `itineraries.trip_id → trips` created a circular dependency that caused Alembic to fail. Fixed by adding `use_alter=True, name="fk_trips_itinerary_id"` to `Trip.itinerary_id`. This emits the FK as a deferred `ALTER TABLE ADD CONSTRAINT` after both tables exist.

### Alembic reads database URL from settings, not alembic.ini
`alembic.ini` has `localhost:5432` which works locally but not inside Docker (needs `postgres:5432`). Updated `alembic/env.py` to call `settings.database_url` via `create_async_engine` directly, ignoring the ini URL for online migrations.

### PostGIS system tables excluded from Alembic autogenerate
PostGIS ships with Tiger geocoder tables (`tract`, `faces`, `edges`, etc.) in the `public` schema. Added `include_name` filter to `env.py` to exclude these from autogenerate diff so they never appear as "removed" tables.

### pydantic-settings cannot JSON-decode comma-separated list[str]
`ALLOWED_ORIGINS=http://localhost:5173,http://localhost:19006` fails if the field is typed `list[str]` — pydantic-settings v2 tries to `json.loads()` the value before field validators run. Changed `allowed_origins` to `str` with a `get_allowed_origins()` method that splits on comma. `main.py` calls `settings.get_allowed_origins()`.

### ARM64 postgres image
`postgis/postgis:15-3.3` has no ARM64 build. Changed to `15-3.4` which ships a native `linux/arm64` manifest.

### alembic/script.py.mako was missing
The Mako template file required by Alembic to generate migration files was not present. Created it at `triply-backend/alembic/script.py.mako`.

## What was completed

### Configuration / harness
- `CLAUDE.md` — fully filled in with stack, architecture notes, conventions
- `.claude/docs/tasks.md` — 35 tasks decomposed and prioritised
- `.claude/docs/plans/initial-architecture.md` — full architecture plan with data models and risk notes
- `.claude/rules/code-style.md` — Python + TypeScript stack-specific sections filled in
- `.claude/rules/testing.md` — pytest + Vitest + Jest patterns filled in

### triply-shared (TypeScript)
- `types/trip.ts` — TripRequest, Activity, ItineraryDay, Itinerary, Trip
- `types/poi.ts` — POI
- `types/session.ts` — ChatTurn, PlanningSession
- `types/wallet.ts` — TripBudget, Expense, WalletChatTurn, BudgetSummary
- `types/scan.ts` — ScanUpload, ScanResult, ReceiptResult, MenuResult, MenuDish
- `types/index.ts` — barrel export
- `constants/prompts.ts`, `constants/refinements.ts`, `constants/categories.ts`
- `api/plannerApi.ts` — planTrip (SSE via fetch streaming), refineTrip
- `api/tripApi.ts` — createTrip, getTrips, getTrip, deleteTrip, activateTrip
- `api/walletApi.ts` — logExpense, getBudgetSummary, sendWalletMessage, uploadScan
- `index.ts` — root barrel export
- `package.json`, `tsconfig.json`

### triply-backend (FastAPI + Python)
- `main.py` — FastAPI app, CORS middleware, 4 routers
- `Dockerfile`, `requirements.txt`, `.env.example`
- `scripts/init-db.sql` — CREATE EXTENSION postgis, vector, uuid-ossp
- `app/core/config.py` — pydantic-settings with `get_allowed_origins()` fix
- `app/core/database.py` — async SQLAlchemy engine, Base, get_db
- `app/core/cache.py` — Redis client, cache_get/set/delete
- `app/core/deps.py` — FastAPI dependency injection
- `app/models/trip.py` — Trip, Itinerary, PlanningSession (with use_alter FK)
- `app/models/expense.py` — TripBudget, Expense
- `app/models/scan.py` — ScanUpload
- `app/models/__init__.py`
- `app/schemas/trip.py` — Pydantic v2 request/response schemas
- `app/routers/planner.py` — POST /plan (SSE), POST /refine
- `app/routers/trips.py` — GET/POST/DELETE /trips, POST /trips/{id}/activate
- `app/routers/wallet.py` — GET summary, POST expenses, POST chat, POST scan
- `app/routers/pois.py` — GET /pois
- `app/services/llm/base.py` — LLMClient protocol
- `app/services/llm/claude.py` — ClaudeClient (claude-opus-4-6)
- `app/services/llm/gemini.py` — GeminiClient
- `app/services/llm/openai.py` — OpenAIClient
- `app/services/llm/factory.py` — get_llm_client() from LLM_PROVIDER env var
- `app/services/ai_service.py` — extract_trip_intent, stream_itinerary, refine_itinerary
- `app/services/poi_service.py` — Google Places API + Redis cache
- `app/services/trip_service.py` — CRUD + activate
- `app/services/wallet_service.py` — budget, expense logging, wallet chat
- `app/services/scan_service.py` — receipt/menu analysis, PDF extraction
- `alembic/env.py` — async migrations, include_name filter, reads URL from settings
- `alembic/script.py.mako` — Alembic migration template
- `alembic/versions/01650a140a1b_initial_schema.py` — initial migration (applied ✓)
- `tests/unit/test_llm_factory.py` — placeholder tests

### triply-frontend (React + Vite)
- `package.json`, `tsconfig.json`, `tsconfig.node.json`, `vite.config.ts`
- `tailwind.config.ts`, `index.html`
- `src/main.tsx` — React + QueryClient + BrowserRouter entry point
- `src/index.css` — Tailwind directives
- `src/App.tsx` — Route definitions
- `src/pages/Home.tsx` — prompt input + example chips
- `src/pages/ItineraryPage.tsx` — day card display (streaming state placeholder)
- `src/pages/MyTrips.tsx` — trip list via TanStack Query
- `src/stores/itineraryStore.ts` — Zustand store with appendDay, patchDays
- `src/stores/chatStore.ts` — chat history store
- `src/stores/walletStore.ts` — budget summary + wallet chat store
- `src/stores/preferencesStore.ts` — persisted user preferences

### triply-mobile (Expo)
- `package.json` (user updated: added expo-build-properties, pinned react-native-maps to 1.14.0)
- `app.json`
- `app/_layout.tsx` — root layout with QueryClientProvider
- `app/(tabs)/_layout.tsx` — bottom tab navigation
- `app/(tabs)/index.tsx` — Home screen with prompt input + example chips
- `app/(tabs)/trips.tsx` — My Trips tab
- `app/(tabs)/preferences.tsx` — Preferences tab placeholder
- `app/itinerary/[id].tsx` — Itinerary screen placeholder

### Infrastructure
- `docker-compose.yml` — postgres (postgis:15-3.4), redis, backend with hot-reload
- `Makefile` — up/down/logs/shell/migrate/makemigration/test/lint/build/reset-db

## Current state

- Docker containers: postgres, redis, backend all running ✓
- Database migration: applied, all 6 tables exist ✓
- Backend API: reachable at http://localhost:8000, docs at http://localhost:8000/docs ✓
- Frontend: dependencies NOT YET installed (`npm install` not run)
- Mobile: dependencies NOT YET installed (`npm install` not run)
- triply-shared: NOT YET built (`npm run build` not run)
- API keys: `.env` created but keys not filled in (ANTHROPIC_API_KEY, GOOGLE_PLACES_API_KEY)

## Exact next steps to resume

1. Install frontend deps:
   ```bash
   cd triply-shared && npm install && npm run build
   cd triply-frontend && npm install && npm run dev
   cd triply-mobile && npm install
   ```

2. Fill in `.env` API keys — minimum needed to test: `ANTHROPIC_API_KEY` + `GOOGLE_PLACES_API_KEY`

3. First feature task: **Wire SSE streaming in the web frontend**
   - `triply-frontend/src/hooks/useSSEStream.ts` — write the hook
   - `triply-frontend/src/pages/Home.tsx` — call `plannerApi.planTrip` on submit, populate `itineraryStore`, navigate to `/itinerary/new`
   - `triply-frontend/src/pages/ItineraryPage.tsx` — render streaming day cards as they arrive

4. Second task: **Implement proper SSE day-by-day streaming in `ai_service.py`**
   - The current `stream_itinerary` in `app/services/ai_service.py` just forwards raw LLM chunks
   - Needs to buffer JSON and emit complete `ItineraryDay` objects per `data:` event
