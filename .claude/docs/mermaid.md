# Triply — User Flow

This diagram covers the complete end-to-end user journey across all five product areas: trip planning, conversational refinement, trip activation, wallet tracking, and the scan & advisor feature.

**Colour coding**
- 🔵 Blue — core screens and navigation
- 🟢 Green — AI processing steps
- 🟡 Amber — wallet and budget actions
- 🔴 Red — scan and advisor actions
- ⚪ Gray — decision points

---

```mermaid
flowchart TD

    %% ─────────────────────────────────────────
    %% ENTRY
    %% ─────────────────────────────────────────

    START([User opens Triply]) --> HOME[Home Screen\nPrompt input + example chips]

    HOME --> PREFS{Has preferences\nset?}
    PREFS -- No --> SET_PREFS[Set preferences\nInterests · Budget · Pace · Diet]
    PREFS -- Yes --> PROMPT
    SET_PREFS --> PROMPT

    %% ─────────────────────────────────────────
    %% TRIP PLANNING
    %% ─────────────────────────────────────────

    PROMPT[Enter trip prompt\ne.g. 5 days in Tokyo budget $2000] --> INTENT[AI extracts structured\nTripRequest JSON]

    INTENT --> POI[Google Places API\nRetrieves 20-60 candidate POIs]
    POI --> RANK[Rank + filter\nGeo-cluster by day]
    RANK --> GEN[LLM generates\nday-by-day itinerary\nStreamed via SSE]

    GEN --> ITIN[Itinerary View\nDay cards + Map + Why recommended]

    %% ─────────────────────────────────────────
    %% REFINEMENT LOOP
    %% ─────────────────────────────────────────

    ITIN --> HAPPY{Happy with\nitinerary?}

    HAPPY -- No --> REFINE[Type refinement prompt\nor tap quick-action chip]
    REFINE --> DELTA[AI patches changed days only\nDelta returned not full regen]
    DELTA --> ITIN

    HAPPY -- Yes --> SAVE[Save trip\nStored in PostgreSQL]

    %% ─────────────────────────────────────────
    %% MY TRIPS
    %% ─────────────────────────────────────────

    SAVE --> MY_TRIPS[My Trips\nList of saved trips]
    MY_TRIPS --> LOAD{Action?}

    LOAD -- Edit --> ITIN
    LOAD -- Start Trip --> ACTIVATE

    %% ─────────────────────────────────────────
    %% ACTIVE TRIP — WALLET
    %% ─────────────────────────────────────────

    ACTIVATE[Mark trip Active\nWallet tab unlocks] --> BUDGET_GEN[AI auto-generates\nbudget allocation\nFood · Transport · Activities · Buffer]

    BUDGET_GEN --> ON_TRIP[On-Trip View\nPlan tab + Wallet tab]

    ON_TRIP --> WALLET_ACTION{Wallet action?}

    WALLET_ACTION -- Log expense via chat --> WALLET_CHAT[Type expense in Wallet chat\ne.g. just paid 45 EUR for lunch]
    WALLET_CHAT --> AI_LOG[AI parses · categorizes\nlogs expense · benchmarks price]
    AI_LOG --> FLAG{Price\nflagged?}
    FLAG -- Yes --> WARN[AI warns: 2x local average\nSuggests cheaper alternatives]
    FLAG -- No --> UPDATE_BUDGET
    WARN --> UPDATE_BUDGET[Budget summary card updates\nPlanned vs actual per category]

    WALLET_ACTION -- Quick-add from activity card --> QUICK[Log Actual sheet\nPre-filled with planned cost]
    QUICK --> UPDATE_BUDGET

    WALLET_ACTION -- Scan receipt or menu --> SCAN

    UPDATE_BUDGET --> LOW{Remaining\nbudget below 30%?}
    LOW -- Yes --> ALERT[AI proactive alert\nOffer to replan remaining days]
    ALERT --> REPLAN{Accept\nreplan?}
    REPLAN -- Yes --> DELTA
    REPLAN -- No --> ON_TRIP
    LOW -- No --> ON_TRIP

    %% ─────────────────────────────────────────
    %% SCAN & ADVISOR
    %% ─────────────────────────────────────────

    SCAN[Upload photo or PDF\nReceipt or Menu] --> DETECT[AI detects document type\nReceipt · Menu · Both]

    DETECT --> DOC_TYPE{Document\ntype?}

    DOC_TYPE -- Receipt --> RECEIPT[Receipt Analysis\nLine items · Charge explanations · Flags]
    RECEIPT --> ONE_TAP{Log expense\nfrom receipt?}
    ONE_TAP -- Yes --> UPDATE_BUDGET
    ONE_TAP -- No --> ON_TRIP

    DOC_TYPE -- Menu --> MENU[Menu Translation\nAll dishes in English]
    MENU --> DIETARY[Dietary Safety Filter\nSafe · Check · Avoid per dish]
    DIETARY --> ON_TRIP

    DOC_TYPE -- Both --> RECEIPT
    RECEIPT --> MENU

    %% ─────────────────────────────────────────
    %% TRIP COMPLETE
    %% ─────────────────────────────────────────

    ON_TRIP --> DONE{Trip\ncomplete?}
    DONE -- Yes --> COMPLETE[Mark trip Completed\nFull expense summary]
    COMPLETE --> MY_TRIPS
    DONE -- No --> ON_TRIP

    %% ─────────────────────────────────────────
    %% STYLES
    %% ─────────────────────────────────────────

    classDef core fill:#E6F1FB,stroke:#185FA5,color:#0C447C
    classDef ai fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef wallet fill:#FAEEDA,stroke:#BA7517,color:#633806
    classDef scan fill:#FAECE7,stroke:#993C1D,color:#4A1B0C
    classDef decision fill:#F1EFE8,stroke:#5F5E5A,color:#2C2C2A
    classDef terminal fill:#2C2C2A,stroke:#2C2C2A,color:#F1EFE8

    class HOME,PROMPT,ITIN,SAVE,MY_TRIPS,ON_TRIP,ACTIVATE,COMPLETE core
    class INTENT,POI,RANK,GEN,DELTA,REFINE,BUDGET_GEN,AI_LOG,ALERT ai
    class WALLET_CHAT,QUICK,UPDATE_BUDGET,WARN wallet
    class SCAN,DETECT,RECEIPT,MENU,DIETARY scan
    class HAPPY,LOAD,WALLET_ACTION,FLAG,LOW,DOC_TYPE,ONE_TAP,DONE,REPLAN,PREFS decision
    class START,SET_PREFS terminal
```

---

## Flow sections

### 1. Entry
User lands on the home screen. If preferences have not been set, they are prompted to add interests, budget range, dietary needs, and travel pace before continuing. Preferences are stored in `localStorage` (web) or `AsyncStorage` (mobile) — no account required for MVP.

### 2. Trip planning
The user types a natural language prompt. The system runs a four-step AI pipeline: intent extraction → Google Places POI retrieval → ranking and geo-clustering → LLM itinerary generation streamed day-by-day via SSE. The first day card appears within ~3 seconds.

### 3. Refinement loop
After viewing the itinerary the user can refine it conversationally or via quick-action chips. The AI patches only the affected days (delta, not full regeneration) and updates the map and cards in place. This loop continues until the user is satisfied and saves.

### 4. My Trips
Saved trips are listed with destination, days, cost, and status. From here the user can return to edit a planning-status trip, or mark a trip as Active to begin travel mode.

### 5. Active trip — Wallet
Activating a trip unlocks the Wallet tab and triggers AI budget allocation across six categories. The user can log expenses three ways: free-form chat, quick-add from an activity card, or by scanning a receipt. The budget summary card updates in real time. When remaining budget drops below 30%, the AI proactively offers to replan the remaining days.

### 6. Scan & Advisor
The user uploads a photo or PDF. The AI auto-detects the document type. Receipts are broken down line by line with plain-English explanations for unfamiliar charges, and a one-tap button logs the total to the wallet. Menus are translated in full with a dietary safety indicator (✓ Safe · ⚠ Check · ✗ Avoid) per dish based on the user's stored preferences.

### 7. Trip complete
The user marks the trip as completed. A full expense summary is shown. The trip moves to the completed state in My Trips and remains accessible as a reference.

---

*Triply User Flow — matches PRD v1.5*