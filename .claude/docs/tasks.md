# Tasks

## 🔴 In Progress


## 🟡 Up Next
- [ ] Wire Wallet screens: replace mock data with `getBudgetSummary`, wire `logExpense` and `sendWalletMessage`
- [ ] Implement conversational refinement: wire `refineTrip` + `patchDays` in refinement panel

## ⚪ Backlog

### Backend — AI Layer
- [ ] Implement intent extraction properly: call `extract_trip_intent` in the `/plan` handler before POI retrieval
- [ ] Implement wallet LLM tool use properly: structured tool calling (`log_expense`, `benchmark_price`, `get_budget_summary`, `generate_replan`) via Anthropic tool use API
- [ ] Implement proactive budget advisor: fire alert in wallet chat when remaining drops below 30% (once per trip via `alert_fired` flag)
- [ ] Add Redis POI caching TTL strategy and Google Places API error handling with graceful degradation

### Backend — Trip & Session Management
- [ ] Implement planning session persistence: store ChatTurn[] in `planning_sessions` table, include `session_id` in /plan and /refine flows
- [ ] Implement POST /refine properly: validate returned delta days with Pydantic, patch itinerary version number

### Web Frontend — Core
- [ ] Integrate Google Maps JS SDK: MapView component with day-grouped numbered markers, auto-fit bounds, day filter
- [ ] Build user preferences panel/page in web

### Web Frontend — Trip Wallet
- [ ] Build Wallet tab inside ItineraryPage: BudgetSummaryCard, per-category breakdown with progress bars, color coding
- [ ] Build "Log Actual" quick-add on activity cards (active trips only)
- [ ] Build Wallet chat input: call `walletApi.sendWalletMessage`, render WalletChatTurn list
- [ ] Build "Start Trip" button: calls `activateTrip`, unlocks Wallet tab
- [ ] Build Scan button + upload sheet, ScanResultCard with receipt/menu display

### Mobile App
- [ ] Wire `plannerApi.planTrip` SSE stream on mobile (fetch + streaming reader) — navigate to `itinerary/[id]`
- [ ] Build swipeable day tabs and ActivityCard component for `itinerary/[id]`
- [ ] Integrate `react-native-maps`: day-grouped markers, bounds fit, full-screen toggle
- [ ] Build bottom sheet chat for refinement + quick-action chips
- [ ] Build Wallet tab on mobile: budget summary, expense logging, wallet chat
- [ ] Build Scan & Advisor flow: camera roll / file picker, upload to `walletApi.uploadScan`, ScanResultCard
- [ ] Wire "tap address → open native Google Maps" deep link (`Linking.openURL`)

### Shared Package
- [ ] Add `api/` barrel export to `triply-shared/index.ts`

### Testing
- [ ] Write integration tests for POST /plan (mock LLM + Google Places, verify SSE stream output)
- [ ] Write unit tests for `wallet_service.py`: `log_expense`, `get_budget_summary`, `create_budget_for_trip`
- [ ] Write unit tests for `scan_service.py`: PDF extraction, receipt/menu classification
- [ ] Write web component tests: Home prompt submit, ItineraryPage day card render, MyTrips list

## ✅ Done

- [x] Wire "Save journey" → `createTrip`, "Start trip" → `activateTrip` in `ItineraryPage.tsx` (2026-04-06)
- [x] API keys added to `.env` (`ANTHROPIC_API_KEY`, `GOOGLE_PLACES_API_KEY`)
- [x] SSE streaming wired end-to-end: `useSSEStream.ts` hook, `Generating.tsx` consumes stream, navigates to `/itinerary/:id` on complete
- [x] `ai_service.py` — single LLM call (Sonnet), buffers full response, emits `_type:meta` + per-day SSE events
- [x] `plannerApi.ts` — handles meta event via `onMeta` callback, sends snake_case fields backend expects
- [x] `claude.py` — switched to `claude-sonnet-4-6`, increased `max_tokens` to 16000
- [x] Backend logging — structured `[plan]` log lines for each pipeline stage
- [x] Truncation recovery — salvages complete days from partially-truncated LLM responses
- [x] Markdown fence stripping in both `extract_trip_intent` and `stream_itinerary`
- [x] React StrictMode double-fire fix — removed `started.current` guard so cleanup→restart works correctly

- [x] Design system updated to Siemens Teal palette — `design.md` revised, `terracotta`→`teal`, `clay`→`obsidian`, `sage`/`amber` removed
- [x] Design system documented — `.claude/docs/design.md` (The Oasis Narrative / Digital Sanctuary)
- [x] Web UI — all 6 screens implemented (Home, Generating, Itinerary, Wallet, MyTrips, Preferences)
- [x] Web UI — Teal + Sand Tailwind tokens, dark mode, shared UI primitives (Button, Card, Chip, Badge, CategoryPill, NavBar)
- [x] Web — triply-shared CJS/ESM fix via Vite alias to TS source
- [x] Web — PostCSS config created, Tailwind now compiles correctly
- [x] Mobile UI — all screens implemented (Home, Trips, Preferences, Itinerary, Wallet)
- [x] Mobile — StyleSheet-based Desert Oasis theme (NativeWind dropped due to Expo SDK 51 conflicts)
- [x] Mobile — Ionicons tab bar, teal active state
- [x] Mobile — Metro config wired to triply-shared TS source
- [x] Initialize `triply-shared`: TypeScript package with all data model interfaces + constants + API service functions (`plannerApi`, `tripApi`, `walletApi`)
- [x] Initialize `triply-backend`: FastAPI project structure, `main.py`, Dockerfile, `requirements.txt`, pydantic-settings config (with `get_allowed_origins()` fix), async SQLAlchemy + asyncpg, Alembic, all routers, all services, LLM client layer (Claude/Gemini/OpenAI)
- [x] Set up Docker Compose: `postgis/postgis:15-3.4` (ARM64 native), redis, backend with hot-reload; Makefile with all dev targets
- [x] Fix circular FK (`trips ↔ itineraries`): added `use_alter=True` on `Trip.itinerary_id`
- [x] Fix Alembic env.py: reads `DATABASE_URL` from settings (not `alembic.ini`), excludes PostGIS system tables via `include_name` filter
- [x] Create `alembic/script.py.mako` migration template
- [x] Run initial Alembic migration: all 6 tables created in PostgreSQL ✓
- [x] Initialize `triply-frontend`: React 18 + Vite + TypeScript, Tailwind CSS, React Router v6, TanStack Query, Zustand — Home/ItineraryPage/MyTrips pages + all Zustand stores
- [x] Initialize `triply-mobile`: Expo managed workflow, Expo Router — Home/Trips/Preferences tabs + itinerary screen
- [x] Write `CLAUDE.md`, architecture plan, task list, code-style and testing rules
