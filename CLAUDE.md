# CLAUDE.md

This file provides guidance to Claude Code when working with code in this repository.

# Triply

## Project Overview
Triply is an AI-first travel itinerary planner available on web and mobile. Users describe a trip in plain English and receive a personalized, day-by-day itinerary. They can refine it conversationally, view it on a map, save it, and track their spending with a built-in Trip Wallet.

**No auth for MVP.** Preferences stored in localStorage/AsyncStorage.

## Stack & Key Technologies

### Backend (`triply-backend/`)
- Language: Python 3.11
- Framework: FastAPI (async)
- ORM: SQLAlchemy 2.0 async + asyncpg
- Migrations: Alembic
- Validation: Pydantic v2
- Database: PostgreSQL 15 + PostGIS + pgvector
- Caching: Redis
- HTTP client: httpx (async)
- AI layer: Model-agnostic `LLMClient` protocol — Claude / Gemini / OpenAI via `LLM_PROVIDER` env var
- Streaming: Server-Sent Events (SSE)
- POI source: Google Places API
- Vision/PDF: Claude Vision / Gemini Vision + pdfplumber

### Web Frontend (`triply-frontend/`)
- Language: TypeScript
- Framework: React 18 + Vite
- Styling: Tailwind CSS + shadcn/ui
- Server state: TanStack Query (React Query)
- Client state: Zustand
- Maps: Google Maps JS SDK
- HTTP: Axios (shared base instance via triply-shared)
- Routing: React Router v6

### Mobile App (`triply-mobile/`)
- Framework: React Native + Expo (managed workflow)
- Navigation: Expo Router (file-based)
- Styling: NativeWind
- Maps: react-native-maps + Google Maps SDK
- Server state: TanStack Query
- Client state: Zustand
- HTTP: Axios (shared via triply-shared)
- UI Kit: Gluestack UI
- Build: Expo EAS

### Shared Package (`triply-shared/`)
- TypeScript interfaces for all data models
- Axios service functions: `plannerApi.ts`, `tripApi.ts`
- Constants: example prompts, refinement actions, category lists

### Infrastructure
- Local dev: Docker Compose + Makefile
- Containers: triply-backend · postgres · redis
- Web dev: Vite (outside Docker, connects to backend container)
- Mobile dev: Expo Go / iOS Simulator / Android Emulator
- Package manager (frontend/mobile): npm
- Package manager (backend): pip

## Directory Structure

```
triply/
├── triply-backend/
│   ├── main.py
│   ├── requirements.txt
│   ├── Dockerfile
│   ├── .env.example
│   ├── alembic/
│   └── app/
│       ├── core/          # config, database, cache, deps
│       ├── models/        # SQLAlchemy ORM models
│       ├── schemas/       # Pydantic v2 schemas
│       ├── routers/       # FastAPI route handlers
│       ├── services/      # business logic (ai, poi, trip, wallet, scan)
│       └── utils/
├── triply-frontend/
│   ├── src/
│   │   ├── components/    # React components
│   │   ├── pages/         # Route pages
│   │   ├── stores/        # Zustand stores
│   │   ├── hooks/         # Custom React hooks
│   │   └── lib/           # Utilities
│   └── index.html
├── triply-mobile/
│   └── app/               # Expo Router file-based routes
├── triply-shared/
│   ├── types/             # TypeScript interfaces
│   ├── api/               # plannerApi.ts, tripApi.ts
│   └── constants/
├── docker-compose.yml
└── Makefile
```

## Common Commands

- Dev server (backend): `make up` or `docker-compose up`
- Dev server (web): `cd triply-frontend && npm run dev`
- Dev server (mobile): `cd triply-mobile && npx expo start`
- Run tests (backend): `make test` or `cd triply-backend && pytest`
- Run tests (web): `cd triply-frontend && npm test`
- Lint (backend): `cd triply-backend && ruff check .`
- Lint (web): `cd triply-frontend && npm run lint`
- Build (web): `cd triply-frontend && npm run build`
- Migrate: `make migrate` or `cd triply-backend && alembic upgrade head`
- Logs: `make logs`

## Architecture Notes

### Critical design decisions
1. **LLM never invents places** — it only schedules from Google Places API candidates. Reliability depends on this rule.
2. **Model-agnostic AI layer** — `LLMClient` protocol with `ClaudeClient`, `GeminiClient`, `OpenAIClient`. Switch via `LLM_PROVIDER` env var.
3. **SSE streaming** — backend streams itinerary JSON chunks; frontend renders day cards progressively. First card visible in ~3s.
4. **Delta refinement** — conversational refinement returns only changed days, not full regeneration. Keeps costs low.
5. **Wallet uses tool use** — free-form expense logging via LLM tool calls (`log_expense`, `benchmark_price`, `get_budget_summary`, `generate_replan`).
6. **triply-shared** — single source of truth for TypeScript types and Axios service functions. Used by both web and mobile.
7. **No auth for MVP** — user preferences in localStorage/AsyncStorage only.

### Key API endpoints
- `POST /plan` — generate itinerary (SSE stream)
- `POST /refine` — conversational refinement (returns delta days)
- `GET/POST/DELETE /trips` — trip CRUD
- `POST /wallet/log` — log expense via tool use
- `POST /wallet/scan` — upload receipt/menu for vision analysis
- `GET /pois` — POI search (cached via Redis)

## Coding Conventions

### Python (backend)
- Async everywhere — use `async def` for all route handlers and service methods
- All LLM outputs validated with Pydantic before returning to client
- Auto-retry on Pydantic validation failure (max 2 retries)
- Use typed SQLAlchemy models, not raw SQL strings
- Service layer owns business logic — routers are thin
- Env vars via `pydantic-settings` in `app/core/config.py`

### TypeScript (frontend/mobile/shared)
- Strict TypeScript — no `any`
- All data types from `triply-shared` — never duplicate type definitions
- TanStack Query for all server state — no manual fetch in components
- Zustand stores are the single source of truth for client state
- Prefer named exports over default exports
- Component files: PascalCase. Utility files: camelCase.

## Available Skills
- /setup        — bootstrap project from a pasted PRD (run this first)
- /focus        — scope current session to one specific task
- /review       — full code review (security, perf, style)
- /debug        — structured root-cause debugging
- /commit       — semantic commit message
- /catchup      — summarise what changed, resume a session
- /session-save — dump plan + progress to .claude/docs/session-logs/
- /fix-issue    — fix a numbered issue
- /task-update  — update checkbox status in .claude/docs/tasks.md

## Memory Protocol
At the start of EVERY session:
1. Read .claude/docs/tasks.md to understand current state
2. Read .claude/docs/problems-solved.md to avoid known pitfalls
3. Check .claude/docs/plans/ for any active plan file
4. Then ask me what to work on (or proceed if I've already said)

Before starting ANY task:
- Move it to 🔴 In Progress in .claude/docs/tasks.md BEFORE writing any code

At the END of every session:
1. Update checkbox status in .claude/docs/tasks.md
2. Log any new problems/solutions to .claude/docs/problems-solved.md
3. Run /session-save if significant work was done
