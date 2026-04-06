# Session Log — 2026-04-06: UI Implementation (Web + Mobile)

## What Was Worked On
Full implementation of all Triply UI screens for web (React + Tailwind) and mobile (React Native + Expo), based on the Desert Oasis / Digital Mirage design system established from Stitch mockups.

---

## Decisions Made

### Design System
- Created `.claude/docs/design.md` as the canonical design reference for the team
- Desert Oasis palette: Terracotta `#B35C44`, Sand `#F9F4F1`, Obsidian `#1E1B18`, Ash `#2D2926`
- Playfair Display for headings, Inter for UI/body
- Tailwind `darkMode: "class"` — dark mode toggled via `<html>` class, persisted in localStorage

### Web: triply-shared CJS → ESM fix
- `triply-shared` compiles to CJS (`"module": "CommonJS"` in tsconfig)
- Rollup (Vite prod build) can't statically analyze `__exportStar` from CJS
- Fix: Vite alias in `vite.config.ts` points directly at TypeScript source files, bypassing `dist/`
- Sub-path imports (`triply-shared/api/tripApi`) handled via regex alias

### Web: `process.env` in triply-shared API files
- `plannerApi.ts`, `tripApi.ts`, `walletApi.ts` used `process.env.TRIPLY_API_URL`
- Browser has no `process` — fixed with `typeof process !== "undefined"` guard

### Web: Missing PostCSS config
- Tailwind was installed but not running — no `postcss.config.js` existed
- Created `postcss.config.js` with tailwindcss + autoprefixer

### Mobile: NativeWind dropped
- NativeWind v4 + Expo SDK 51 had unresolvable conflicts (`react-native-worklets/plugin`, `jsxImportSource` collisions with expo-router)
- Decision: drop NativeWind entirely, use React Native `StyleSheet` with Desert Oasis tokens
- Created `triply-mobile/theme.ts` as the single source of truth for colors, radius, shadow

### Mobile: Metro + triply-shared
- Metro needs `extraNodeModules` + `watchFolders` to resolve triply-shared TypeScript source
- `@babel/runtime` installed in triply-shared to support Metro transpiling its TS directly

---

## Completed This Session

### Design
- [x] `.claude/docs/design.md` — full design system documentation

### Web Frontend (`triply-frontend/`)
- [x] `tailwind.config.ts` — Desert Oasis tokens, darkMode: "class"
- [x] `postcss.config.js` — created (was missing)
- [x] `vite.config.ts` — triply-shared alias to TS source, regex for sub-paths
- [x] `index.html` — Playfair Display + Inter Google Fonts
- [x] `src/index.css` — base styles with dark mode body rules
- [x] `src/hooks/useDarkMode.ts` — localStorage-persisted dark mode toggle
- [x] `src/components/ui/Button.tsx` — primary / secondary / ghost variants
- [x] `src/components/ui/Card.tsx` — warm shadow light / border-only dark
- [x] `src/components/ui/Chip.tsx` — pill shape, selected/unselected
- [x] `src/components/ui/Badge.tsx` — TripStatus badges (planned/active/completed)
- [x] `src/components/ui/CategoryPill.tsx` — food/culture/transport/accommodation/leisure
- [x] `src/components/ui/NavBar.tsx` — sticky top nav + dark mode toggle
- [x] `src/pages/Home.tsx` — rewritten with Desert Oasis design
- [x] `src/pages/Generating.tsx` — new, skeleton shimmer + pulsing T logo
- [x] `src/pages/ItineraryPage.tsx` — rewritten, two-column desktop, mobile FAB
- [x] `src/pages/MyTrips.tsx` — rewritten, filter tabs, gradient trip cards, empty state
- [x] `src/pages/WalletPage.tsx` — new, budget card, category bars, log form, wallet chat
- [x] `src/pages/Preferences.tsx` — new, chip groups, currency dropdown, accessibility checkboxes
- [x] `src/App.tsx` — all routes wired

### Mobile (`triply-mobile/`)
- [x] `theme.ts` — Desert Oasis color/radius/shadow tokens
- [x] `babel.config.js` — plain `babel-preset-expo` (NativeWind removed)
- [x] `metro.config.js` — extraNodeModules + watchFolders for triply-shared
- [x] `stores/itineraryStore.ts` — local copy for mobile
- [x] `app/_layout.tsx` — QueryClientProvider, all stack screens registered
- [x] `app/(tabs)/_layout.tsx` — Ionicons tab bar, terracotta active tint
- [x] `app/(tabs)/index.tsx` — Home screen, StyleSheet
- [x] `app/(tabs)/trips.tsx` — My Journeys, filter chips (fixed height), gradient cards
- [x] `app/(tabs)/preferences.tsx` — chip groups + Switch toggles
- [x] `app/itinerary/[id].tsx` — map strip, day tabs, activity cards, refine modal
- [x] `app/itinerary/wallet.tsx` — budget card, category bars, log expense modal, wallet chat

---

## Still In Progress / Not Started

### Backend Wiring (next major task)
- [ ] SSE streaming: `Home.tsx` submit → `plannerApi.planTrip` → navigate to `/generating` → populate itineraryStore → redirect to `/itinerary/:id`
- [ ] `Generating.tsx` needs to auto-navigate when stream completes
- [ ] `ItineraryPage.tsx` "Save journey" button → `createTrip` API call
- [ ] `ItineraryPage.tsx` "Start trip" button → `activateTrip` API call
- [ ] Wallet screens: replace MOCK_SUMMARY with `useQuery(getBudgetSummary)`
- [ ] Wallet log expense form → `logExpense` API
- [ ] Wallet chat → `sendWalletMessage` API
- [ ] Mobile: same SSE wiring on Home screen

### Minor UI gaps
- [ ] Tab bar icons on mobile show as triangles in some states (Ionicons font loading)
- [ ] Web `ItineraryPage` refinement chat not yet wired to `refineTrip`
- [ ] `MyTrips` on web: filter tabs not wired (filter state exists but trips aren't filtered client-side yet — needs status field from API)

---

## Exact Next Steps to Resume

1. **Read this file** + `.claude/docs/tasks.md` to get context
2. **Start backend wiring** — begin with SSE streaming hook:
   - Create `src/hooks/useSSEStream.ts` in triply-frontend
   - Update `Home.tsx` to call `plannerApi.planTrip` on submit
   - Update `Generating.tsx` to consume the stream and redirect
3. Make sure backend is running: `make up` from repo root
4. Test end-to-end: type a prompt → see skeleton → see itinerary stream in
