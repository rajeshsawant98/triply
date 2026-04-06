# Triply — Product Requirements Document

**Version:** 1.5  
**Project:** Triply — AI-Powered Travel Itinerary Planner  
**Platforms:** Web (React + Vite) · Mobile (React Native + Expo) · Backend (FastAPI)  
**Auth:** None for MVP  

---

## 1. Product Overview

### What it is
Triply is an AI-first travel itinerary planner available on web and mobile. Users describe a trip in plain English and receive a personalized, day-by-day itinerary. They can refine it conversationally, view it on a map, and save it for later — from any device.

### Problem statement
Planning a multi-day trip requires juggling destinations, budgets, opening hours, travel time, food preferences, and personal interests across dozens of browser tabs. Existing tools either provide raw lists with no scheduling, or rigid form-based planners with no intelligence.

### Opportunity
An LLM-powered planner that understands natural language, respects real-world constraints, and supports iterative refinement can replace hours of manual research with a single conversation — on web or mobile.

### What makes Triply different
- Natural language trip input — no forms required
- Day-by-day structured itinerary output, not just a list of places
- Conversational refinement ("make day 2 more relaxed", "add more food spots")
- Built-in Trip Wallet — plan and track your budget in the same app, not a separate tool
- Planned cost vs actual spend tracked per activity, with AI-powered price benchmarking and proactive replanning
- Model-agnostic AI layer — works with Claude, Gemini, or GPT-4
- Native mobile app (iOS + Android) sharing the same backend and business logic as the web app

---

## 2. Full Tech Stack

### Backend — `triply-backend/`
| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | FastAPI + Python 3.11 | Async, fast, excellent Pydantic integration |
| ORM | SQLAlchemy 2.0 async | Async-native, pairs with asyncpg |
| Migrations | Alembic | Schema versioning |
| Validation | Pydantic v2 | All LLM outputs validated before returning |
| Database | PostgreSQL 15 + PostGIS | Geospatial queries, production-grade |
| Vector search | pgvector (PostgreSQL extension) | Semantic POI search without a separate vector DB |
| Caching | Redis | POI result caching, session storage |
| HTTP client | httpx | Async external API calls |
| AI layer | Model-agnostic `LLMClient` interface | Claude / Gemini / OpenAI switchable via env var |
| Streaming | Server-Sent Events (SSE) | Stream itinerary generation to frontend |
| POI source | Google Places API | Single source for all POI data |

### Web Frontend — `triply-frontend/`
| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React 18 + Vite + TypeScript | Fast dev server, clean config |
| Styling | Tailwind CSS + shadcn/ui | Best combo for polished UIs fast |
| Server state | TanStack Query (React Query) | Caching, loading states, error handling for API calls |
| Client state | Zustand | Session state, current itinerary, chat history |
| Maps | Google Maps JS SDK | Day-grouped markers, place popups |
| HTTP | Axios | Base instance shared with mobile via triply-shared |
| Routing | React Router v6 | |

### Mobile App — `triply-mobile/`
| Layer | Technology | Notes |
|-------|-----------|-------|
| Framework | React Native + Expo (managed workflow) | iOS + Android from one codebase |
| Navigation | Expo Router | File-based routing, mirrors Next.js conventions |
| Styling | NativeWind | Tailwind for React Native — mirrors web styling approach |
| Maps | react-native-maps + Google Maps SDK | Same API key as web |
| Server state | TanStack Query | Same patterns as web |
| Client state | Zustand | Shared store logic with web |
| HTTP | Axios | Shared API service layer via triply-shared |
| UI Kit | Gluestack UI | Cross-platform accessible components |
| Build | Expo EAS | Cloud builds for iOS + Android |

### Shared Package — `triply-shared/`
| Layer | Technology | Notes |
|-------|-----------|-------|
| Types | TypeScript interfaces | All data models: Itinerary, Activity, POI, etc. |
| API services | Axios service functions | `plannerApi.ts`, `tripApi.ts` — used by both web and mobile |
| Constants | TypeScript | Example prompts, refinement actions, category lists |

### Infrastructure
| Component | Technology |
|-----------|-----------|
| Local dev | Docker Compose + Makefile |
| Containers | triply-backend · postgres · redis |
| Dev task runner | Makefile — shortcuts for up, down, migrate, logs, shell, test |
| Web dev server | Vite (outside Docker, connects to backend container) |
| Mobile dev | Expo Go app on device / iOS Simulator / Android Emulator |

---

## 3. Repository Structure

```
triply/
├── triply-backend/          # FastAPI + PostgreSQL + AI layer
├── triply-frontend/         # React + Vite web app
├── triply-mobile/           # React Native + Expo mobile app
├── triply-shared/           # Shared TypeScript types + API services
├── docker-compose.yml       # Backend services: postgres, redis, api
└── Makefile                 # Dev task runner — up, down, migrate, logs, etc.
```

### Why a shared package
Web and mobile consume identical APIs and work with identical data shapes. Putting types and API service functions in `triply-shared` means:
- A type change in `Itinerary` is fixed in one place, not two
- `plannerApi.ts` is written once and imported by both apps
- No drift between web and mobile data contracts

---

## 4. Goals and Objectives

### Product goals
- Generate a complete, feasible day-by-day itinerary from a single natural language prompt
- Support conversational editing without losing prior context
- Visualize the itinerary on an interactive Google Map (web and mobile)
- Persist trips so users can return and continue planning
- Deliver a consistent experience across web and iOS/Android

### Success metrics
| Metric | Target |
|--------|--------|
| Itinerary generation success rate | > 95% of valid prompts return a structured itinerary |
| Time to first itinerary | < 15 seconds |
| Avg refinement turns per session | 2–4 |
| Map load with markers | < 3 seconds |
| Trip save success rate | 100% |
| Mobile app crash-free rate | > 99% |
| Mobile cold start time | < 3 seconds |

---

## 5. User Personas

### Persona 1 — The Student Traveler (Primary)
**Name:** Raj, 24, grad student  
**Situation:** Planning a 5-day trip to NYC with a $1,500 budget over spring break  
**Behavior:** Comfortable with AI tools, hates filling out long forms, wants smart suggestions fast  
**Pain point:** Spends 3–4 hours across Google Maps, TripAdvisor, and Reddit to plan a single trip  
**Goal:** Get a solid, balanced itinerary in under 5 minutes that he can tweak — on his phone while commuting

### Persona 2 — The Casual Planner (Secondary)
**Name:** Priya, 31, software engineer  
**Situation:** Weekend trip to San Francisco with her partner, moderate budget  
**Behavior:** Not a frequent traveler, overwhelmed by options, wants curated suggestions  
**Pain point:** Doesn't know where to start; generic "top 10" lists don't account for her preferences  
**Goal:** A ready-to-go plan she can follow on the day — pulled up on her phone

### Persona 3 — The Recruiter / Demo Viewer
**Name:** Recruiter or technical interviewer evaluating the project  
**Situation:** Reviewing a portfolio project or demo  
**Goal:** Sees a technically credible, well-structured AI system with clean web and mobile UIs

---

## 6. User Journey

### Web
```
1. Land on homepage
   └── See hero with prompt input and example prompts

2. Enter trip prompt
   └── e.g. "5 days in Tokyo, budget $2000, love food and temples"

3. System processes prompt
   ├── Extract structured trip intent (destination, days, budget, interests)
   ├── Retrieve candidate POIs via Google Places API
   ├── Rank and filter by preferences + geo-clustering
   └── Stream day-by-day itinerary via LLM (cards appear as they generate)

4. View itinerary
   ├── Day cards with activities, times, costs
   ├── Interactive Google Map with day-grouped markers
   └── Each activity shows name, category, time, cost, why recommended

5. Refine conversationally
   ├── Type follow-up: "make day 3 more relaxed"
   ├── System patches only the affected day
   └── Map and cards update in place

6. Save trip
   └── Trip persisted to PostgreSQL, accessible from "My Trips"

7. Return to saved trip
   └── Load previous itinerary, continue refining or export
```

### Mobile
```
1. Open app → Home screen with prompt input + recent trips

2. Enter trip prompt (text or voice via keyboard mic)

3. Loading screen with streaming progress indicator
   └── Day cards appear progressively as LLM generates them

4. Itinerary view
   ├── Swipeable day tabs
   ├── Activity cards with cost, time, why recommended
   └── Full-screen map view toggle

5. Refine via bottom sheet chat input
   └── Quick-action chips: "More budget friendly", "Less walking", etc.

6. Save → accessible from My Trips tab

7. Use itinerary on-the-go
   └── Tap activity address → opens in native Google Maps
```

---

## 7. Functional Requirements

### A. Trip Input

| ID | Requirement | Platform |
|----|-------------|----------|
| TI-01 | User can enter a free-form natural language trip prompt | Web + Mobile |
| TI-02 | Prompt accepts at minimum: destination, days, budget, interests | Web + Mobile |
| TI-03 | System infers missing fields with sensible defaults | Web + Mobile |
| TI-04 | Structured form panel available as optional alternative to free text | Web |
| TI-05 | Example prompt chips shown to guide new users | Web + Mobile |
| TI-06 | Mobile supports voice-to-text via device keyboard | Mobile |

**Structured fields extracted from prompt:**
```
destination, numDays, budget, budgetLabel, season, startDate,
interests[], mustVisit[], exclusions[], transportMode,
dietaryPreferences[], travelPace, groupType, hotelArea
```

### B. AI Itinerary Generation

| ID | Requirement | Platform |
|----|-------------|----------|
| AI-01 | System extracts a structured `TripRequest` JSON from the user's prompt | Backend |
| AI-02 | System retrieves 20–60 candidate POIs from Google Places API | Backend |
| AI-03 | POIs filtered by: category match, budget, open hours, geo-proximity | Backend |
| AI-04 | LLM generates a complete day-by-day `Itinerary` JSON object | Backend |
| AI-05 | Each activity includes: name, category, address, lat/lng, times, cost, why recommended | Backend |
| AI-06 | Itinerary respects: daily budget, travel time, meal timing, opening hours | Backend |
| AI-07 | LLM output validated against Pydantic schema before returning | Backend |
| AI-08 | Validation failure triggers auto-retry with corrective prompt (max 2 retries) | Backend |
| AI-09 | Response streams via SSE — web and mobile render cards as they arrive | Web + Mobile |
| AI-10 | Generation completes in under 15 seconds for trips up to 7 days | Backend |

### C. Conversational Refinement

| ID | Requirement | Platform |
|----|-------------|----------|
| CR-01 | User can type follow-up refinement prompts after generation | Web + Mobile |
| CR-02 | Full session history and current itinerary JSON sent with each refinement call | Backend |
| CR-03 | System returns delta (only changed days), not full regeneration | Backend |
| CR-04 | Quick-action chips: "More budget friendly", "Add nightlife", "Less walking", "More relaxed", "More nature" | Web + Mobile |
| CR-05 | Itinerary patches in place — map and cards update without full reload | Web + Mobile |
| CR-06 | Chat history displayed alongside itinerary panel | Web |
| CR-07 | Chat accessible via bottom sheet on mobile | Mobile |

### D. Map & Visualization

| ID | Requirement | Platform |
|----|-------------|----------|
| MAP-01 | Google Map renders with all itinerary activities as markers | Web + Mobile |
| MAP-02 | Each activity shown as numbered marker | Web + Mobile |
| MAP-03 | Markers color-coded by day | Web + Mobile |
| MAP-04 | Tapping a marker shows popup: name, category, time | Web + Mobile |
| MAP-05 | Map auto-fits bounds to show all markers | Web + Mobile |
| MAP-06 | Selecting a day highlights only that day's markers | Web + Mobile |
| MAP-07 | Full-screen map toggle from itinerary view | Mobile |
| MAP-08 | Tapping activity address opens in native Google Maps | Mobile |

### E. Trip Management

| ID | Requirement | Platform |
|----|-------------|----------|
| TM-01 | User can save the current itinerary with a single tap/click | Web + Mobile |
| TM-02 | Saved trips listed on My Trips page/tab | Web + Mobile |
| TM-03 | User can load a saved trip and continue refining | Web + Mobile |
| TM-04 | User can delete a saved trip | Web + Mobile |
| TM-05 | Each saved trip shows: destination, days, total cost, creation date | Web + Mobile |
| TM-06 | User can mark a saved trip as **Active** — this unlocks the Wallet tab | Web + Mobile |
| TM-07 | Trip status: `planning` → `active` → `completed` | Backend |

### F. User Profile (Lightweight — no auth)

| ID | Requirement | Platform |
|----|-------------|----------|
| UP-01 | User can set preferences: interests, food, budget sensitivity, pace, group type | Web + Mobile |
| UP-02 | Preferences stored in localStorage (web) / AsyncStorage (mobile) | Web + Mobile |
| UP-03 | Preferences automatically merged into trip planning prompts | Web + Mobile |
| UP-04 | User can edit preferences at any time | Web + Mobile |

### G. Trip Wallet

The Trip Wallet is a fully integrated budget tracking layer that activates once a trip is marked Active. It lives in a dedicated **Wallet tab** inside the trip view alongside the Plan tab. Activity cards on the Plan tab gain a **"Log Actual"** quick-add button when the trip is active.

#### G1 — Trip status and wallet activation

| ID | Requirement | Platform |
|----|-------------|----------|
| TW-01 | Wallet tab is visible but locked on all trips in `planning` status | Web + Mobile |
| TW-02 | User marks trip as Active via a prominent "Start Trip" button | Web + Mobile |
| TW-03 | Marking active transitions trip to `active` status and unlocks the Wallet tab | Backend |
| TW-04 | On activation, AI auto-generates a budget allocation across 6 categories based on itinerary cost estimates | Backend |
| TW-05 | User can adjust any category allocation in the Wallet tab | Web + Mobile |

**Budget categories:** Food · Transport · Accommodation · Activities · Shopping · Buffer

#### G2 — Budget summary view

| ID | Requirement | Platform |
|----|-------------|----------|
| TW-06 | Wallet tab shows a persistent budget summary card at the top | Web + Mobile |
| TW-07 | Summary card shows: total budget, total spent, remaining, days remaining | Web + Mobile |
| TW-08 | Per-category breakdown shows planned vs actual spend with a progress bar | Web + Mobile |
| TW-09 | Budget summary updates in real time as expenses are logged | Web + Mobile |
| TW-10 | Color coding: green = under budget, amber = within 20% of limit, red = over | Web + Mobile |

#### G3 — Expense logging (two paths)

**Path 1 — Quick-add from activity card (Plan tab)**

| ID | Requirement | Platform |
|----|-------------|----------|
| TW-11 | Each activity card on the Plan tab shows a "Log Actual" button when trip is Active | Web + Mobile |
| TW-12 | Tapping "Log Actual" opens a pre-filled form: activity name, category, planned cost | Web + Mobile |
| TW-13 | User edits the amount and confirms — expense is logged instantly | Web + Mobile |
| TW-14 | Activity card updates to show planned vs actual: "Planned $25 · Actual $38" | Web + Mobile |
| TW-15 | If actual > planned by > 20%, card is flagged with an amber indicator | Web + Mobile |

**Path 2 — Free-form chat in Wallet tab**

| ID | Requirement | Platform |
|----|-------------|----------|
| TW-16 | Wallet tab has a chat input at the bottom for free-form expense logging | Web + Mobile |
| TW-17 | User says "just paid €45 for lunch near the Colosseum" → AI parses, categorizes, and logs it | Backend |
| TW-18 | AI responds with confirmation + context: amount logged, category, remaining in that category | Web + Mobile |
| TW-19 | AI uses its training knowledge to benchmark the price against typical local costs | Backend |
| TW-20 | If price is significantly above local average, AI flags it: "That's ~2x the local average for this area" | Backend |
| TW-21 | Chat supports on-demand summaries: "How am I doing?" → AI returns a natural language budget status | Backend |

#### G4 — Proactive budget advisor

| ID | Requirement | Platform |
|----|-------------|----------|
| TW-22 | When remaining budget drops below 30%, AI proactively sends an alert message in the Wallet chat | Backend |
| TW-23 | Alert offers to replan remaining days to fit the budget: "Want me to adjust Days 4–5?" | Backend |
| TW-24 | If user accepts, AI generates a revised itinerary for remaining days and patches the Plan tab | Backend |
| TW-25 | Revised activities are marked with a "Budget adjusted" badge on the Plan tab | Web + Mobile |
| TW-26 | Alert fires once per trip — not repeatedly | Backend |

### H. Scan & Advisor (On-Trip AI Vision)

The Scan & Advisor feature turns the device camera into a real-time travel assistant. Available inside the Wallet tab when a trip is Active, it lets users upload photos or PDFs of receipts and menus and get instant AI-powered analysis — expense logging, charge explanations, menu translation, and dietary safety checks — all in one place.

**Entry point:** Wallet tab → "Scan" button (alongside "+ Log Expense")  
**Input formats:** Photo upload (JPEG, PNG, HEIC) · PDF upload · Camera roll picker  
**Real-time camera scan:** Deferred to post-MVP  
**AI model:** Multimodal LLM (Claude Vision / Gemini Vision) — handles OCR, translation, and reasoning natively. No separate OCR service required.  
**PDF handling:** Text extracted server-side with `pdfplumber` before sending to LLM.

After analysis, results appear as a rich card in the Wallet chat thread — the same conversational surface as expense logging.

#### H1 — File upload

| ID | Requirement | Platform |
|----|-------------|----------|
| SC-01 | "Scan" button in Wallet tab opens an upload sheet: camera roll / file picker | Web + Mobile |
| SC-02 | Accepted formats: JPEG, PNG, HEIC, PDF | Web + Mobile |
| SC-03 | Max file size: 10MB per upload | Backend |
| SC-04 | AI auto-detects document type: receipt, menu, or both | Backend |
| SC-05 | Processing indicator shown while AI analyses the image | Web + Mobile |
| SC-06 | Result appears as a rich card in the Wallet chat thread | Web + Mobile |

#### H2 — Receipt analysis

| ID | Requirement | Platform |
|----|-------------|----------|
| SC-07 | AI extracts and lists all line items from the receipt in plain English | Backend |
| SC-08 | Each unfamiliar charge is explained in plain English with local context | Backend |
| SC-09 | Examples: "Coperto €3 — Italian cover charge, standard practice (€2–4/person)", "TVA 20% — French VAT, legally required to be included in menu prices" | Backend |
| SC-10 | AI flags any charge that appears unusual, excessive, or potentially erroneous | Backend |
| SC-11 | Total amount is surfaced prominently with currency and USD equivalent | Backend |
| SC-12 | Receipt card shows a one-tap "Log this expense" button — pre-fills Wallet with parsed total and category | Web + Mobile |
| SC-13 | Tapping "Log this expense" adds the expense and dismisses the card | Web + Mobile |

#### H3 — Menu translation and dish explanation

| ID | Requirement | Platform |
|----|-------------|----------|
| SC-14 | AI detects the menu language and translates the full menu to English | Backend |
| SC-15 | Each dish gets a plain English description of what it is and key ingredients | Backend |
| SC-16 | Translation preserves menu structure: sections, dish names, prices | Backend |
| SC-17 | Translated menu is displayed as a scrollable card in the Wallet chat | Web + Mobile |
| SC-18 | User can ask follow-up questions about specific dishes in the same chat thread | Web + Mobile |

#### H4 — Dietary safety filter

| ID | Requirement | Platform |
|----|-------------|----------|
| SC-19 | AI cross-references every dish against the user's `dietaryPreferences` from their profile | Backend |
| SC-20 | Each dish is marked with a clear indicator: ✓ Safe · ⚠ Check · ✗ Avoid | Web + Mobile |
| SC-21 | Dietary check works across languages — "œufs" detected as eggs even on a French menu | Backend |
| SC-22 | Hidden ingredients in dish descriptions are flagged: "sauce may contain dairy", "fried in shared oil" | Backend |
| SC-23 | ✗ Avoid dishes are visually de-emphasised; ✓ Safe dishes are highlighted | Web + Mobile |
| SC-24 | If user has no dietary preferences set, AI prompts them to add preferences for better results | Web + Mobile |
| SC-25 | User can ask follow-up: "Which dishes are safe for me?" → AI filters and lists them | Backend |

---

## 8. Non-Functional Requirements

| Category | Requirement |
|----------|-------------|
| Performance | Itinerary generation API responds in < 15s for 5-day trips |
| Performance | Map renders and fits markers in < 3s |
| Performance | Web page loads under 2s (Vite production build) |
| Performance | Mobile cold start under 3s |
| Scalability | Backend services are stateless — each request includes full context |
| Reliability | LLM output validated with Pydantic; failed validation triggers auto-retry |
| Reliability | Google Places API failures degrade gracefully with cached fallback data |
| Usability | Web app fully usable on desktop and tablet |
| Usability | Mobile app runs on iOS 15+ and Android 11+ |
| Security | No sensitive data stored beyond localStorage / AsyncStorage preferences |
| Maintainability | AI layer is model-agnostic — provider swappable via `LLM_PROVIDER` env var |
| Portability | Full backend runs locally via `docker-compose up`; common tasks available via `make` |
| Code sharing | Types and API service functions shared between web and mobile via `triply-shared` |

---

## 9. System Overview

```
┌──────────────────────┐     ┌──────────────────────┐
│   Web Frontend       │     │   Mobile App         │
│   React + Vite       │     │   React Native       │
│   Google Maps JS     │     │   Expo + RN Maps     │
└──────────┬───────────┘     └──────────┬───────────┘
           │                            │
           │     ┌──────────────────┐   │
           └────►│  triply-shared   │◄──┘
                 │  Types + API svc │
                 └────────┬─────────┘
                          │ HTTP / REST + SSE
           ┌──────────────▼──────────────────────────┐
           │         Backend (FastAPI + Python)        │
           │     /plan · /refine · /trips · /pois     │
           └──────┬──────────────────┬────────────────┘
                  │                  │
         ┌────────▼───────┐  ┌───────▼──────────┐
         │   AI Service   │  │   POI Service    │
         │ LLM calls      │  │ Google Places API│
         │ Intent extract │  │ Geo filtering    │
         │ Itinerary gen  │  │ Ranking          │
         └────────┬───────┘  └───────┬──────────┘
                  │                  │
         ┌────────▼──────────────────▼────────────────┐
         │       PostgreSQL + PostGIS + pgvector       │
         ├────────────────────────────────────────────┤
         │                   Redis                    │
         └────────────────────────────────────────────┘
```

---

## 10. AI System Design

### 10.1 Intent Extraction
**Input:** Raw prompt string + optional user preferences  
**Output:** Structured `TripRequest` JSON  
**Strategy:** LLM with JSON mode / tool use. Pydantic validation. Auto-retry on failure (max 2).

### 10.2 Itinerary Generation
**Input:** `TripConstraints` + ranked `POI[]` list (20–40 candidates from Google Places)  
**Output:** Structured `Itinerary` JSON, streamed day-by-day via SSE

**Critical rule:** The LLM never invents places. It only schedules and sequences from the retrieved Google Places candidates. This is the single most important reliability decision in the system.

```
System prompt:
  "You are a professional travel planner. Generate a feasible day-by-day
   itinerary from the provided POI candidates.
   - Respect opening hours and travel time between places
   - Group geographically close places on the same day
   - Balance cost per day within the daily budget envelope
   - Include breakfast, lunch, and dinner slots
   - For each activity write a 1-sentence whyRecommended explanation
   Return ONLY valid JSON matching the Itinerary schema."
```

### 10.3 Conversational Refinement
**Input:** Full `ChatTurn[]` history + current `Itinerary` JSON + new user message  
**Output:** Array of changed `ItineraryDay` objects only (delta, not full regeneration)

Delta patching keeps API costs low and preserves the user's implicit approval of unchanged days.

### 10.4 Model-Agnostic AI Layer

```python
class LLMClient(Protocol):
    async def complete(self, system: str, user: str) -> str: ...
    async def stream(self, system: str, user: str) -> AsyncIterator[str]: ...
```

Implementations: `ClaudeClient`, `GeminiClient`, `OpenAIClient`  
Active provider set via: `LLM_PROVIDER=claude|gemini|openai`

### 10.5 Streaming Strategy
- Backend streams itinerary JSON chunks via **Server-Sent Events (SSE)**
- Web: `EventSource` API — renders day cards as chunks arrive
- Mobile: `fetch` with streaming reader — same progressive rendering
- User sees the first day card within ~3 seconds of submitting the prompt

### 10.6 Trip Wallet — AI Tool Use

The Wallet chat uses Claude tool use to handle structured operations from free-form user messages. The LLM decides which tool to call based on the user's message.

**Tools:**
```python
log_expense(
    tripId: str,
    amount: float,
    currency: str,
    category: Literal["food", "transport", "accommodation", "activities", "shopping", "other"],
    description: str
) -> ExpenseLogResult

get_budget_summary(
    tripId: str
) -> BudgetSummary

benchmark_price(
    amount: float,
    currency: str,
    city: str,
    description: str
) -> PriceBenchmark   # uses LLM knowledge, no external API

generate_replan(
    tripId: str,
    remainingBudget: float,
    remainingDays: int[]
) -> ItineraryDay[]   # patches Plan tab via same delta mechanism as /refine
```

**Example tool call flow:**
```
User: "Just paid €45 for lunch near the Colosseum"

LLM selects: log_expense(amount=45, currency="EUR", category="food",
             description="Lunch near Colosseum")
         AND benchmark_price(amount=45, currency="EUR", city="Rome",
             description="lunch for two near major attraction")

Response: "Logged €45 (~$49) for food. Heads up — that's about 2x
           the local average for this area (€18–22 is typical).
           You have $290 left in your food budget for 3 days."
```

### 10.7 Scan & Advisor — Vision AI

**Input:** Image (JPEG/PNG/HEIC) or PDF + user dietary preferences + destination city  
**Output:** Structured scan result card rendered in Wallet chat  
**Model:** Multimodal LLM (Claude Vision / Gemini Vision) — handles OCR and reasoning natively  
**PDF path:** `pdfplumber` extracts text server-side → text sent to LLM (no vision needed)

**Document type detection:**
The LLM first classifies the uploaded document as `receipt`, `menu`, or `both`, then runs the appropriate analysis pipeline.

**Receipt analysis prompt strategy:**
```
System: "You are a travel expense advisor. Analyse this receipt for a traveler
         in {destination}. Extract all line items. Explain any unfamiliar charges
         in plain English with local context. Flag anything unusual or excessive.
         Return structured JSON: { items[], unknownCharges[], flags[], total, currency }"
```

**Menu analysis prompt strategy:**
```
System: "You are a multilingual menu advisor. The user has these dietary
         restrictions: {dietaryPreferences}. Translate this menu to English.
         For each dish: provide a plain English description and key ingredients.
         Mark each dish as SAFE, CHECK, or AVOID based on the user's restrictions.
         Flag hidden allergens where possible.
         Return structured JSON: { language, sections[{ name, dishes[] }] }"
```

**Dietary detection across languages:**
The LLM handles ingredient detection cross-lingually. "œufs", "uova", "huevos" are all detected as eggs against a "no eggs" preference without any translation preprocessing. This is a core advantage of using a multimodal LLM over traditional OCR + translation pipelines.

**Scan result card schema:**
```typescript
ScanResult {
  type: "receipt" | "menu" | "both"
  receipt?: {
    items: { name: string, amount: number, currency: string }[]
    unknownCharges: { name: string, amount: number, explanation: string }[]
    flags: { description: string, severity: "info" | "warning" | "error" }[]
    total: number
    currency: string
  }
  menu?: {
    detectedLanguage: string
    sections: {
      name: string
      dishes: {
        originalName: string
        translatedName: string
        description: string
        price?: number
        dietaryStatus: "safe" | "check" | "avoid"
        dietaryNote?: string   // "contains dairy in sauce"
      }[]
    }[]
  }
}
```

---

## 11. Data Models

### TripRequest
```typescript
{
  destination: string
  numDays: number
  budget?: number
  budgetLabel?: "budget" | "moderate" | "premium"
  season?: string
  startDate?: string
  interests: string[]
  mustVisit: string[]
  exclusions: string[]
  transportMode?: "transit" | "car" | "walking" | "mixed"
  hotelArea?: string
  dietaryPreferences: string[]
  travelPace?: "relaxed" | "balanced" | "packed"
  groupType?: "solo" | "couple" | "friends" | "family"
  rawPrompt: string
}
```

### Activity
```typescript
{
  id: string
  placeId?: string            // Google Places place_id
  name: string
  category: string
  startTime: string           // "10:00"
  endTime: string             // "12:30"
  durationMinutes: number
  estimatedCost: number
  address: string
  lat: number
  lng: number
  whyRecommended: string      // LLM-generated explanation
  googleMapsUrl?: string      // Deep link to Google Maps
}
```

### ItineraryDay
```typescript
{
  dayNumber: number
  date?: string
  theme: string               // "Art + History", "Nature + Food"
  activities: Activity[]
  totalCost: number
  totalDistanceKm: number
  notes?: string
}
```

### Itinerary
```typescript
{
  id: string
  destination: string
  numDays: number
  days: ItineraryDay[]
  totalEstimatedCost: number
  summary: string
  generatedAt: string
  version: number
}
```

### POI
```typescript
{
  id: string
  placeId: string             // Google Places place_id
  name: string
  category: string
  subcategories: string[]
  address: string
  lat: number
  lng: number
  rating?: number
  priceLevel?: number         // 0–4 (from Google Places)
  openingHours?: object
  googleMapsUrl?: string
  photoReference?: string     // Google Places photo reference
}
```

### ChatTurn
```typescript
{
  role: "user" | "assistant"
  content: string
  timestamp: string
}
```

### PlanningSession
```typescript
{
  id: string
  itineraryId?: string
  turns: ChatTurn[]
  createdAt: string
  updatedAt: string
}
```

### TripBudget
```typescript
{
  id: string
  tripId: string
  totalBudget: number
  currency: string
  allocations: {
    food: number
    transport: number
    accommodation: number
    activities: number
    shopping: number
    buffer: number
  }
  totalSpent: number          // running total, updated on each expense
  createdAt: string
  updatedAt: string
}
```

### Expense
```typescript
{
  id: string
  tripId: string
  amount: number
  currency: string
  category: "food" | "transport" | "accommodation" | "activities" | "shopping" | "other"
  description: string
  activityId?: string         // set if logged via quick-add on an activity card
  plannedAmount?: number      // copied from activity.estimatedCost if activityId set
  flagged: boolean            // true if AI detected price above local average
  flagReason?: string         // AI explanation e.g. "2x local average for this area"
  loggedAt: string
}
```

### WalletChatTurn
```typescript
{
  role: "user" | "assistant"
  content: string
  toolCalls?: ToolCall[]      // tools invoked during this turn
  timestamp: string
}
```

### ScanUpload
```typescript
{
  id: string
  tripId: string
  fileType: "image" | "pdf"
  mimeType: string
  originalFileName: string
  uploadedAt: string
  result?: ScanResult         // null until processing complete
}
```

### ScanResult
```typescript
{
  type: "receipt" | "menu" | "both"
  receipt?: {
    items: { name: string, amount: number, currency: string }[]
    unknownCharges: { name: string, amount: number, explanation: string }[]
    flags: { description: string, severity: "info" | "warning" | "error" }[]
    total: number
    currency: string
    suggestedExpense?: {      // pre-filled for one-tap logging
      amount: number
      currency: string
      category: string
    }
  }
  menu?: {
    detectedLanguage: string
    sections: {
      name: string
      dishes: {
        originalName: string
        translatedName: string
        description: string
        price?: number
        dietaryStatus: "safe" | "check" | "avoid"
        dietaryNote?: string
      }[]
    }[]
  }
}
```

---

## 12. Project Structure

### Backend — `triply-backend/`
```
triply-backend/
├── main.py
├── requirements.txt
├── Dockerfile
├── .env.example
├── alembic/
│   └── versions/
└── app/
    ├── core/
    │   ├── config.py          # pydantic-settings, all env vars
    │   ├── database.py        # async SQLAlchemy engine + session
    │   ├── cache.py           # Redis client
    │   └── deps.py            # FastAPI dependency injection
    ├── models/                # SQLAlchemy ORM models
    │   ├── trip.py
    │   ├── itinerary.py
    │   ├── poi.py
    │   └── session.py
    ├── schemas/               # Pydantic v2 schemas
    │   ├── trip.py
    │   ├── itinerary.py
    │   ├── poi.py
    │   └── planner.py         # TripRequest, TripConstraints, PlannerOutput
    ├── routers/
    │   ├── planner.py         # POST /plan (SSE stream), POST /refine
    │   ├── trips.py           # GET/POST/DELETE /trips, POST /trips/:id/activate
    │   ├── wallet.py          # GET/POST /wallet/:tripId/expenses, POST /wallet/:tripId/chat
    │   ├── scan.py            # POST /scan/upload — multipart image/PDF upload + analysis
    │   └── poi.py             # GET /pois/search
    ├── services/
    │   ├── ai/
    │   │   ├── llm_client.py          # Protocol interface
    │   │   ├── claude_client.py
    │   │   ├── gemini_client.py
    │   │   ├── openai_client.py
    │   │   ├── intent_extractor.py
    │   │   ├── itinerary_generator.py
    │   │   └── refinement_agent.py
    │   ├── poi/
    │   │   ├── poi_service.py
    │   │   ├── google_places.py       # All POI data from Google Places API
    │   │   └── geo_utils.py
    │   ├── wallet/
    │   │   ├── expense_service.py     # CRUD for expenses + budget tracking
    │   │   ├── budget_allocator.py    # Auto-split budget across categories
    │   │   ├── price_benchmarker.py   # LLM-based price context (no external API)
    │   │   └── budget_advisor.py      # Proactive low-budget replanning
    │   ├── scan/
    │   │   ├── scan_service.py        # Orchestrates vision analysis pipeline
    │   │   ├── receipt_analyser.py    # Receipt line items + charge explanation
    │   │   ├── menu_analyser.py       # Translation + dietary safety filter
    │   │   └── pdf_extractor.py       # pdfplumber text extraction for PDF uploads
    │   └── ranking/
    │       └── ranker.py
    └── utils/
        ├── haversine.py
        └── time_utils.py
```

### Web Frontend — `triply-frontend/`
```
triply-frontend/
├── index.html
├── vite.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── pages/
    │   ├── LandingPage.tsx
    │   ├── PlannerPage.tsx        # Prompt + itinerary + map
    │   └── MyTripsPage.tsx
    ├── components/
    │   ├── layout/
    │   │   └── Header.tsx
    │   ├── planner/
    │   │   ├── PromptInput.tsx
    │   │   ├── RefinementChips.tsx
    │   │   └── ChatHistory.tsx
    │   ├── itinerary/
    │   │   ├── ItineraryPanel.tsx
    │   │   ├── DayCard.tsx
    │   │   └── ActivityCard.tsx       # shows "Log Actual" button when trip is Active
    │   ├── map/
    │   │   └── TripMap.tsx
    │   └── wallet/
    │       ├── WalletTab.tsx          # root of Wallet tab
    │       ├── BudgetSummaryCard.tsx  # total + per-category breakdown
    │       ├── ExpenseFeed.tsx        # chronological list of logged expenses
    │       ├── LogExpenseSheet.tsx    # quick-add form (pre-filled from activity)
    │       ├── WalletChat.tsx         # free-form expense chat input + history
    │       ├── ScanUploadButton.tsx   # triggers file picker
    │       ├── ReceiptCard.tsx        # rich receipt result card in chat
    │       └── MenuCard.tsx           # translated menu with dietary indicators
    ├── hooks/
    │   ├── usePlanner.ts
    │   └── useTrips.ts
    ├── store/
    │   └── plannerStore.ts
    └── constants/
        └── refinementActions.ts
```

### Mobile App — `triply-mobile/`
```
triply-mobile/
├── app.json
├── eas.json
├── babel.config.js
├── tailwind.config.js
└── app/
    ├── _layout.tsx
    ├── index.tsx              # Home screen
    ├── planner.tsx            # Itinerary + map
    ├── trips.tsx              # My Trips tab
    ├── profile.tsx            # Preferences
    └── components/
        ├── planner/
        │   ├── PromptInput.tsx
        │   ├── RefinementSheet.tsx
        │   └── StreamingIndicator.tsx
        ├── itinerary/
        │   ├── DayTabs.tsx
        │   ├── ActivityCard.tsx       # shows "Log Actual" button when trip is Active
        │   └── CostSummary.tsx
        ├── wallet/
        │   ├── WalletTab.tsx
        │   ├── BudgetSummaryCard.tsx
        │   ├── ExpenseFeed.tsx
        │   ├── LogExpenseSheet.tsx    # bottom sheet quick-add
        │   ├── WalletChat.tsx
        │   ├── ScanUploadSheet.tsx    # bottom sheet file picker
        │   ├── ReceiptCard.tsx        # receipt result card in chat
        │   └── MenuCard.tsx           # translated menu with dietary indicators
        └── map/
            ├── TripMapView.tsx
            └── DayMarkers.tsx
```

### Shared Package — `triply-shared/`
```
triply-shared/
├── package.json
├── tsconfig.json
└── src/
    ├── types/
    │   └── index.ts
    ├── services/
    │   ├── api.ts
    │   ├── plannerApi.ts
    │   └── tripApi.ts
    └── constants/
        ├── examplePrompts.ts
        ├── refinementActions.ts
        └── categories.ts
```

---

## 13. API Contracts

### POST /plan
Streams response via SSE.

**Request:**
```json
{
  "prompt": "5 days in Tokyo, budget $2000, love food and temples",
  "userPreferences": {
    "travelPace": "balanced",
    "groupType": "couple",
    "dietaryPreferences": ["vegetarian"]
  }
}
```

**SSE stream events:**
```
event: day
data: { "dayNumber": 1, "theme": "Temples + Street Food", "activities": [...] }

event: day
data: { "dayNumber": 2, "theme": "Art + Markets", "activities": [...] }

event: done
data: { "itineraryId": "itin_abc123", "totalEstimatedCost": 1840, "summary": "..." }
```

### POST /refine
**Request:**
```json
{
  "sessionId": "sess_abc123",
  "currentItinerary": { ...Itinerary },
  "chatHistory": [ ...ChatTurn[] ],
  "message": "Make day 3 more relaxed and add a rooftop bar in the evening"
}
```
**Response:**
```json
{
  "changedDays": [ ...ItineraryDay[] ],
  "assistantMessage": "I've replaced two activities on day 3 with a relaxed park visit and added a rooftop bar at 8pm."
}
```

### GET /trips
**Response:** `Trip[]`

### POST /trips
**Request:** `{ itinerary: Itinerary }`  
**Response:** `{ id: string, savedAt: string }`

### DELETE /trips/:id
**Response:** `{ success: true }`

### GET /pois/search
**Query params:** `destination`, `categories`, `maxResults`  
**Response:** `POI[]`

---

### POST /scan/upload
Accepts a multipart form upload. Returns a `ScanResult` card to render in the Wallet chat.

**Request:** `multipart/form-data`
```
file:   image (JPEG/PNG/HEIC) or PDF — max 10MB
tripId: string
```

**Response:**
```json
{
  "scanId": "scan_abc123",
  "type": "receipt",
  "receipt": {
    "items": [
      { "name": "Pizza Margherita", "amount": 14, "currency": "EUR" },
      { "name": "Coperto", "amount": 3, "currency": "EUR" }
    ],
    "unknownCharges": [
      {
        "name": "Coperto",
        "amount": 3,
        "explanation": "Italian cover charge — standard practice, typically €2–4 per person. Not a scam."
      }
    ],
    "flags": [],
    "total": 45,
    "currency": "EUR",
    "suggestedExpense": {
      "amount": 45,
      "currency": "EUR",
      "category": "food"
    }
  }
}
```

**Menu response example:**
```json
{
  "scanId": "scan_def456",
  "type": "menu",
  "menu": {
    "detectedLanguage": "French",
    "sections": [
      {
        "name": "Entrées",
        "dishes": [
          {
            "originalName": "Œufs mimosa",
            "translatedName": "Deviled eggs",
            "description": "Hard-boiled eggs filled with yolk, mayo, and mustard",
            "price": 8,
            "dietaryStatus": "avoid",
            "dietaryNote": "Contains eggs — conflicts with your vegan preference"
          },
          {
            "originalName": "Salade verte",
            "translatedName": "Green salad",
            "description": "Mixed greens with vinaigrette",
            "price": 6,
            "dietaryStatus": "safe",
            "dietaryNote": null
          }
        ]
      }
    ]
  }
}
```
Marks a trip as Active and generates the initial budget allocation.

**Response:**
```json
{
  "status": "active",
  "budget": {
    "totalBudget": 2000,
    "currency": "USD",
    "allocations": {
      "food": 500,
      "transport": 200,
      "accommodation": 600,
      "activities": 400,
      "shopping": 150,
      "buffer": 150
    }
  }
}
```

### POST /wallet/:tripId/expenses
Log a single expense via quick-add (from activity card).

**Request:**
```json
{
  "amount": 38,
  "currency": "USD",
  "category": "food",
  "description": "Lunch at The Met cafe",
  "activityId": "act_abc123",
  "plannedAmount": 25
}
```
**Response:** `Expense` object

### GET /wallet/:tripId/expenses
**Response:** `Expense[]` + `TripBudget` summary

### POST /wallet/:tripId/chat
Free-form wallet chat — AI uses tool use to parse and act on message.

**Request:**
```json
{
  "message": "Just paid €45 for lunch near the Colosseum",
  "chatHistory": [ ...WalletChatTurn[] ]
}
```
**Response:**
```json
{
  "assistantMessage": "Logged €45 (~$49) for food. That's about 2x the local average for this area — similar spots 2 streets away average €18–22. You have $290 left in your food budget for 3 days.",
  "toolCalls": [
    { "tool": "log_expense", "result": { ...Expense } },
    { "tool": "benchmark_price", "result": { "flagged": true, "reason": "2x local average" } }
  ],
  "updatedBudget": { ...TripBudget }
}
```

---

## 14. Local Development Setup

The project uses **Docker Compose** to run backend services and a **Makefile** at the repo root as the single entry point for all common dev tasks. Both files must be created as part of Phase 1 scaffolding.

### docker-compose.yml
Located at `triply/docker-compose.yml`. Runs three containers:

| Service | Image | Port | Purpose |
|---------|-------|------|---------|
| `api` | Built from `triply-backend/Dockerfile` | `8000` | FastAPI application |
| `postgres` | `postgres:15` + PostGIS | `5432` | Primary database |
| `redis` | `redis:7-alpine` | `6379` | Caching layer |

All containers share a `triply_network` bridge network. The `api` container depends on `postgres` and `redis` being healthy before starting. Postgres data is persisted via a named volume `postgres_data`.

### Makefile
Located at `triply/Makefile`. Required targets:

| Target | Command | Description |
|--------|---------|-------------|
| `make up` | `docker-compose up --build -d` | Start all backend services |
| `make down` | `docker-compose down` | Stop all services |
| `make restart` | `docker-compose restart api` | Restart only the API container |
| `make logs` | `docker-compose logs -f api` | Tail API logs |
| `make logs-all` | `docker-compose logs -f` | Tail all container logs |
| `make migrate` | Run Alembic `upgrade head` inside api container | Apply DB migrations |
| `make migrate-create` | Alembic `revision --autogenerate` | Create a new migration |
| `make shell` | `docker-compose exec api bash` | Shell into API container |
| `make psql` | `docker-compose exec postgres psql` | Open PostgreSQL prompt |
| `make test` | Run pytest inside api container | Run backend test suite |
| `make lint` | Run ruff + mypy inside api container | Lint and type-check |
| `make fresh` | `down` + remove volumes + `up` + `migrate` | Full clean reset |

### Local setup steps (new developer onboarding)
```bash
# 1. Clone the repo
git clone <repo-url> && cd triply

# 2. Copy and fill in environment files
cp triply-backend/.env.example triply-backend/.env
cp triply-frontend/.env.example triply-frontend/.env.local
cp triply-mobile/.env.example triply-mobile/.env

# 3. Start backend services
make up

# 4. Run database migrations
make migrate

# 5. Start web frontend (separate terminal)
cd triply-frontend && npm install && npm run dev

# 6. Start mobile app (separate terminal)
cd triply-mobile && npm install && npx expo start
```

After step 6, scan the Expo QR code with the Expo Go app on your device, or press `i` for iOS Simulator / `a` for Android Emulator.

---

## 15. Environment Variables

### Backend `.env`
```bash
# Database
DATABASE_URL=postgresql+asyncpg://triply:triply@localhost:5432/triply

# Redis
REDIS_URL=redis://localhost:6379

# LLM Provider — switch between claude | gemini | openai
LLM_PROVIDER=claude

# API Keys (only the active provider needs a key)
ANTHROPIC_API_KEY=
GEMINI_API_KEY=
OPENAI_API_KEY=

# Google Places API (single source for all POI data)
GOOGLE_PLACES_API_KEY=

# App
APP_ENV=development
LOG_LEVEL=info
CORS_ORIGINS=http://localhost:5173,http://localhost:8081
```

### Web Frontend `.env.local`
```bash
VITE_API_BASE_URL=http://localhost:8000
VITE_GOOGLE_MAPS_API_KEY=
```

### Mobile `.env`
```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:8000
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=
```

---

## 15. MVP Scope

### Web MVP — must work end-to-end
- [ ] Landing page with prompt input and example chips
- [ ] Intent extraction from natural language prompt
- [ ] Google Places POI retrieval for any destination
- [ ] LLM itinerary generation — streamed, day-by-day, validated JSON
- [ ] Itinerary rendered as day cards with activity detail
- [ ] Google Map with day-colored, numbered markers
- [ ] At least one refinement turn ("make it cheaper", "more nature")
- [ ] Save trip to PostgreSQL
- [ ] My Trips page — list and load saved trips
- [ ] Mark trip as Active — unlocks Wallet tab
- [ ] Auto-generated budget allocation on activation
- [ ] Wallet tab: budget summary card with per-category breakdown
- [ ] Quick-add "Log Actual" button on activity cards
- [ ] Free-form expense logging via Wallet chat
- [ ] Price benchmarking and flagging in chat responses
- [ ] Proactive low-budget alert at 30% remaining
- [ ] Scan & Advisor — upload photo or PDF of receipt or menu
- [ ] Receipt analysis: itemized breakdown + unfamiliar charge explanations + one-tap expense logging
- [ ] Menu analysis: full translation + dish descriptions
- [ ] Dietary safety filter: ✓/⚠/✗ per dish based on user preferences
- [ ] User preferences in localStorage, merged into prompts
- [ ] `docker-compose.yml` + `Makefile` at repo root — `make up` starts everything

### Mobile MVP — must work end-to-end
- [ ] Home screen with prompt input
- [ ] Streaming progress indicator while generating
- [ ] Swipeable day tabs with activity cards
- [ ] Google Map with day-colored markers
- [ ] Bottom sheet refinement chat input with quick-action chips
- [ ] Save trip and view in My Trips tab
- [ ] Mark trip as Active from My Trips
- [ ] Wallet tab with budget summary card
- [ ] "Log Actual" bottom sheet on activity cards
- [ ] Free-form wallet chat for expense logging
- [ ] Scan & Advisor — upload photo or PDF from camera roll
- [ ] Receipt card and menu card render correctly in Wallet chat
- [ ] Dietary indicators (✓/⚠/✗) visible per dish
- [ ] User preferences in AsyncStorage

### Not in MVP (defer to later)
- User authentication
- Live camera scan (real-time receipt/menu scanning)
- PDF / share export
- Weather-aware planning
- Multiple saved versions of same trip
- Booking / affiliate links
- Expo EAS production build / App Store submission

---

## 16. Phase-Wise Roadmap

### Phase 1 — Foundation (Week 1–2)
- Scaffold all four repos with full folder structures
- `docker-compose.yml` at repo root — spins up FastAPI + PostgreSQL + Redis
- `Makefile` at repo root with targets: `up`, `down`, `restart`, `logs`, `migrate`, `shell`, `test`, `lint`
- Alembic migrations for all core tables
- `triply-shared`: TypeScript types + base Axios API client
- Web: React + Vite + Tailwind + shadcn/ui + routing skeleton
- Mobile: Expo init + NativeWind + Expo Router tab layout
- Google Places API integration + POI search endpoint

### Phase 2 — AI Planning Flow (Week 3–4)
- `intent_extractor.py` — NL → TripRequest
- `itinerary_generator.py` — Google Places POIs → Itinerary JSON with SSE streaming
- `POST /plan` endpoint end-to-end
- Web: ItineraryPanel with DayCards + ActivityCards + streaming
- Web: Google Map with day-grouped markers
- Mobile: Basic itinerary screen consuming same API

### Phase 3 — Conversational Refinement (Week 5–6)
- `refinement_agent.py` with delta patching
- `POST /refine` endpoint
- Web: ChatHistory + RefinementChips
- Mobile: RefinementSheet bottom sheet + quick-action chips
- Zustand itinerary patching on refinement response (shared logic)

### Phase 4 — Trip Management + Wallet (Week 7–8)
- Save / load / delete trips in PostgreSQL
- Trip status field: `planning` → `active` → `completed`
- `POST /trips/:id/activate` — status transition + auto budget allocation
- `TripBudget` and `Expense` DB tables + Alembic migrations
- Web: MyTripsPage + "Start Trip" activation button
- Mobile: My Trips tab + activation flow
- Wallet tab: BudgetSummaryCard + ExpenseFeed + LogExpenseSheet
- Quick-add "Log Actual" on activity cards (web + mobile)
- Wallet chat: free-form expense logging via LLM tool use
- Price benchmarking in chat responses
- Proactive 30% budget alert + offer to replan remaining days
- Session persistence across app restarts

### Phase 5 — Polish + Mobile Build (Week 8–9)
- Loading skeletons and error states on web and mobile
- Onboarding flow for first-time users
- Redis caching for Google Places API results
- Export itinerary as shareable link or PDF
- Expo EAS build — generate `.apk` / `.ipa` for demo

### Phase 6 — Future Extensions (Post-MVP)
- User authentication (Firebase Google Auth or JWT)
- Weather-aware itinerary adjustments
- Multiple POI sources (Yelp, Foursquare)
- Semantic / knowledge graph enrichment layer
- Live camera scan for receipts and menus (real-time, no upload needed)
- See Section 20 for full future scope

---

## 17. Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| LLM hallucinates place names | LLM only schedules from retrieved Google Places candidates — never invents places |
| Itinerary geographically infeasible | Geo-clustering groups nearby places per day before LLM sees them |
| LLM output fails schema validation | Pydantic validation + auto-retry with corrective prompt (max 2 retries) |
| Google Places API quota | Redis cache keyed by destination + category; batch requests |
| LLM latency > 15s | SSE streaming — user sees day cards appear progressively |
| Model provider changes pricing/API | Model-agnostic layer — swap provider via 1-line env var change |
| Web/mobile type drift | `triply-shared` is the single source of truth for all types |
| Mobile build complexity | Expo managed workflow + EAS handles iOS/Android build config |
| Wallet price benchmarking accuracy | Uses LLM training knowledge — clearly labelled as "estimated local average", not guaranteed |
| Budget replan overwrites user-approved days | Replan only patches days the user explicitly approves; original always preserved in DB |

---

## 18. Technical Decisions and Rationale

| Decision | Choice | Rationale |
|----------|--------|-----------|
| Mobile framework | React Native + Expo | Team knows React; code sharing with web; Expo removes build pain |
| Mobile navigation | Expo Router | File-based routing, easier than React Navigation stacks |
| Mobile styling | NativeWind | Mirrors Tailwind from web — same mental model |
| Shared code | `triply-shared` package | One source of truth for types and API calls across web and mobile |
| Streaming | SSE (Server-Sent Events) | Native FastAPI support; works in browser and React Native fetch |
| LLM provider | Model-agnostic | Avoid vendor lock-in; easy to benchmark across providers |
| POI source | Google Places API only | Single high-quality worldwide source; simplifies architecture significantly |
| Database | PostgreSQL + PostGIS + pgvector | Geo queries + future vector search in one container |
| Caching | Redis | Reduces Google Places API costs; fast repeat queries for same destination |
| No Next.js | Vite + React | App not a site; no SEO requirement; simpler config |
| No semantic layer | Deferred | Adds complexity without MVP value; Google Places data is sufficient; can be added later |
| Auth | Skipped for MVP | Reduces scope; localStorage / AsyncStorage sufficient for demo |
| Wallet price benchmarking | LLM knowledge only | Accurate enough for flagging obvious overpricing; no paid external pricing API needed |
| Wallet expense storage | PostgreSQL (same DB) | No separate service needed; expense data is relational and small |

---

## 19. Definition of Done

### Web MVP complete when:
1. User types "5 days in Paris, budget $1500, love food and art" → full streamed itinerary in < 15s
2. Day cards render with times, costs, and why-recommended notes
3. All activities appear as colored numbered markers on Google Map
4. User types "make day 2 more relaxed" → itinerary updates in place
5. User saves trip, marks it Active, and the Wallet tab unlocks
6. User logs "just paid €45 for lunch" in Wallet chat → AI confirms, categorizes, and flags if overpriced
7. Quick-add "Log Actual" on an activity card pre-fills and logs in one tap
8. Budget summary card updates in real time after each expense
9. `make up` + three `.env` files is the entire local setup — no other configuration needed

### Mobile MVP complete when:
1. Same prompt flow works on iOS and Android via Expo Go
2. Swipeable day tabs and activity cards render correctly
3. Map view shows day-colored markers; tapping opens place popup
4. Bottom sheet refinement chat works with quick-action chips
5. Trip can be marked Active from My Trips tab
6. Wallet tab opens with budget summary and expense chat
7. "Log Actual" bottom sheet works from activity cards
8. App runs without crashes on both platforms

---

## 20. Future Scope

These features are intentionally out of MVP scope. They are documented here to inform architectural decisions made today — the data models, API design, and folder structure should not make these hard to add later.

---

### 20.1 Social Layer — Share and Discover Trips

**Vision:** Triply becomes a community of traveler itineraries. Users can share their planned trips publicly, discover curated itineraries from other travelers, and clone a trip as a starting point for their own.

**Core features:**
- **Public trip sharing** — user publishes a trip with a shareable link (`triply.app/t/paris-5days-abc`). Accessible to anyone without login.
- **Trip discovery feed** — browse popular or recently shared itineraries filtered by destination, duration, budget range, and travel style
- **Clone a trip** — one-tap copy of a public itinerary into your own planning space, where you can refine it with AI
- **Trip ratings** — travelers who used a shared itinerary can leave a 1–5 star rating and a note
- **Creator profile** — public page showing a user's shared trips and aggregate ratings

**Technical considerations:**
- Requires auth (user identity for trip ownership and publishing)
- `Trip` model needs `isPublic: boolean`, `publishedAt`, `cloneCount`, `avgRating` fields
- Discovery feed needs a ranking algorithm — combination of clone count, rating, recency, and destination popularity
- Public trip pages are SSR-friendly → this is the one case where Next.js or a static renderer adds SEO value
- Cloned trips start as a full copy with `clonedFromId` reference preserved

---

### 20.2 Packing List Generator

**Vision:** After the itinerary is confirmed, AI generates a personalized packing list based on destination, season, planned activities, trip duration, and group type.

**Core features:**
- **AI-generated packing list** — produced automatically after itinerary is saved, or on demand via "Generate packing list" button
- **Context-aware items** — beach day in the itinerary → sunscreen, swimwear; temple visit → modest clothing; hiking trail → trekking shoes
- **Categorized list** — Clothing · Toiletries · Documents · Electronics · Activities · Health · Snacks
- **Editable** — user can add, remove, and check off items
- **Weather-aware** — if trip dates are set, factor in forecast temperature range for clothing suggestions
- **Checklist sync** — packing list persists per trip; check-off state saved so user can use it while packing

**Technical considerations:**
- Single LLM call with itinerary JSON + destination + season + groupType + duration as context
- New `PackingList` and `PackingItem` DB tables (simple, no complex relationships)
- Mobile: checklist UI with swipe-to-check, grouped by category
- No external APIs needed — LLM training knowledge is sufficient for packing recommendations

**Data model:**
```typescript
PackingList {
  id: string
  tripId: string
  generatedAt: string
  items: PackingItem[]
}

PackingItem {
  id: string
  packingListId: string
  category: string
  name: string
  quantity?: number
  checked: boolean
  addedBy: "ai" | "user"
}
```

---

### 20.3 Flight + Hotel Search Integration

**Vision:** After the itinerary is generated, Triply surfaces relevant flight and hotel options — not as a booking engine, but as a curated starting point that respects the planned budget and hotel area.

**Core features:**
- **Flight suggestions** — show 2–3 relevant flight options for the trip dates from the user's home location to the destination
- **Hotel suggestions** — surface 3–5 hotels near the `hotelArea` specified in the trip, filtered by budget tier and rating
- **Budget awareness** — accommodation and transport costs are already estimated in the itinerary; hotel suggestions stay within the remaining budget envelope
- **Deep links** — tap a flight or hotel card → opens Google Flights / Booking.com / Airbnb in browser with search pre-filled
- **No native booking** — Triply does not handle payments or reservations; it is a concierge, not a booking platform

**Technical considerations:**
- **Flights:** Google Flights deep link (`google.com/travel/flights`) with pre-filled origin, destination, dates — no API key needed for MVP of this feature
- **Hotels:** Google Hotels deep link or optionally Booking.com affiliate links
- **Optional API integrations (post-MVP):** Amadeus Flights API, Booking.com API, Airbnb unofficial search
- Flight and hotel suggestions appear as cards in a new "Book" section below the itinerary summary
- No new DB tables needed for link-out approach; add `flightDeepLink` and `hotelDeepLinks[]` to `Itinerary` if caching links

---

### 20.4 Offline Mode — Download Itinerary for No-Signal Areas

**Vision:** Travelers frequently lose connectivity in foreign countries, underground transit, rural areas, and international roaming situations. Triply lets you download a full trip for offline use before you leave.

**Core features:**
- **Download trip** — one-tap download of complete itinerary: all day cards, activity details, addresses, maps, opening hours
- **Offline map tiles** — download the relevant map region for offline viewing (Mapbox supports offline tile packs natively)
- **Offline wallet** — expense logging still works offline; syncs to server when connection is restored
- **Offline scan** — image upload queued locally, processed when back online
- **Sync indicator** — clear UI state showing "Offline — changes will sync when connected"

**Technical considerations:**
- Mobile only (web can rely on browser cache for basic use)
- **Expo:** `expo-file-system` for local JSON storage; `@react-native-community/netinfo` for connectivity detection
- **Map tiles:** Mapbox offline SDK (requires switching from Google Maps to Mapbox for mobile, or use a separate offline map library)
- **Offline-first data layer:** TanStack Query's `persistQueryClient` + AsyncStorage adapter for query cache persistence
- **Sync strategy:** expense logs written to local SQLite (`expo-sqlite`) while offline; merged to server on reconnect with timestamp-based conflict resolution
- Offline itinerary is a snapshot — not live-updated. User must manually re-download if they refine the trip after downloading

---

### 20.5 Trip Journal — Log Photos and Notes Against Activities

**Vision:** During and after a trip, users can attach photos, voice notes, and text memories to specific activities in the itinerary. The itinerary becomes a personal travel journal, not just a plan.

**Core features:**
- **Photo attachment** — attach 1–5 photos per activity from camera roll or live camera
- **Text note** — freeform note per activity (e.g. "the waiter recommended the truffle pasta — incredible")
- **Activity rating** — 1–5 stars per activity, used to improve future recommendations
- **Journal view** — chronological feed of the trip with photos, notes, and activity cards — like a visual diary
- **AI trip summary** — after trip is marked Complete, AI generates a narrative trip summary from the journal entries ("Your 5 days in Paris: you loved the Marais neighborhood, spent more than planned on food but worth it...")
- **Export** — export the journal as a PDF or shareable web page

**Technical considerations:**
- Photo storage: Supabase Storage, AWS S3, or Cloudflare R2 — not PostgreSQL BLOB
- Thumbnails generated server-side on upload for fast loading
- `JournalEntry` table: `activityId`, `tripId`, `notes`, `rating`, `photoUrls[]`, `createdAt`
- AI summary: single LLM call with all journal entries as context after trip completion
- Mobile: `expo-image-picker` for camera roll access; `expo-camera` for live capture
- Privacy: journal entries are private by default; user can choose to include them when publishing a trip socially (links to Social Layer feature)

**Data model:**
```typescript
JournalEntry {
  id: string
  tripId: string
  activityId?: string         // null if a general trip note
  notes?: string
  rating?: number             // 1–5
  photoUrls: string[]         // CDN URLs
  createdAt: string
}
```

---

*Triply PRD v1.5 — Web + Mobile · Trip Wallet · Scan & Advisor · Future Scope defined · Ready for implementation*