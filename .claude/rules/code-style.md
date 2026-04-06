# Code Style Rules

## General (all languages)
- Write clear, self-documenting code — prefer readable names over comments
- Keep functions small and single-purpose (max ~40 lines is a signal to split)
- No commented-out dead code — delete it, git has history
- Avoid magic numbers — use named constants
- Prefer explicit over implicit

## Error Handling
- Always handle errors explicitly — never silently swallow exceptions
- Log errors with enough context to debug without reproduction
- Use typed/structured errors where the language supports it

## Naming
- Variables and functions: descriptive, no abbreviations unless universal (e.g. id, url)
- Booleans: prefix with is, has, should, can
- Functions: verb-first (getUserById, parse_config, render_chart)

## File Organisation
- One primary concern per file
- Keep imports/requires at the top, grouped: stdlib → third-party → local
- Delete unused imports immediately

## Stack-Specific

### Python (triply-backend)
- Use `async def` for all FastAPI route handlers and service methods — never blocking I/O
- Routers are thin: validate input, call one service method, return response. No business logic in routers.
- All LLM outputs go through a Pydantic model before being returned — never pass raw LLM strings to the client
- Use `pydantic-settings` for config — no `os.getenv()` calls scattered through the code
- SQLAlchemy models in `models/`, Pydantic schemas in `schemas/` — never mix them
- Use `ruff` for linting and formatting (replaces black + flake8)
- Type everything: all function signatures have parameter and return type annotations

### TypeScript (triply-frontend, triply-mobile, triply-shared)
- `strict: true` in tsconfig — no `any`, no `as unknown as X` casts without a comment
- All shared types imported from `triply-shared` — never redefine a type that already exists there
- TanStack Query owns all server state — no `useState` + `useEffect` for data fetching
- Zustand stores use the `immer` middleware for complex state — no manual spread chains
- React components: no inline styles — Tailwind classes only (web), NativeWind classes (mobile)
- Prefer named exports — default exports only for page-level components (Expo Router requirement)
- API service functions live in `triply-shared/api/` — no raw `axios.get()` calls in components
