# Testing Rules

## Philosophy
- Write tests for all new functions and features — no exceptions
- Tests should document intent, not just assert values
- Failing tests are better than no tests — never delete a test to make CI pass

## Structure
- Arrange / Act / Assert pattern for all unit tests
- One logical assertion per test
- Test names should read as a sentence: "returns null when user not found"

## Coverage Expectations
- New code: aim for meaningful coverage of logic branches, not 100% line coverage
- Don't test implementation details — test behaviour and outcomes

## Test Types
- Unit tests: pure logic, no I/O, no network
- Integration tests: test real DB/API connections in isolation
- E2E: only for critical user flows

## Stack-Specific

### Backend (pytest)
- Test runner: `pytest` with `pytest-asyncio` for async tests
- Use `httpx.AsyncClient` with `app` mounted for route-level integration tests — not mocked
- Real database for integration tests: spin up a test PostgreSQL instance via Docker; use a separate `TEST_DATABASE_URL`
- Use `pytest` fixtures for DB session and test data — never share state between tests
- Mock external APIs (Google Places, LLM providers) in unit tests; use real calls only in integration tests with `@pytest.mark.integration`
- Test LLM service methods by mocking `LLMClient.complete` / `.stream` — test the orchestration logic, not the LLM itself
- File naming: `tests/unit/test_<module>.py`, `tests/integration/test_<router>.py`

### Web Frontend (Vitest + React Testing Library)
- Test runner: Vitest (bundled with Vite)
- Component tests: React Testing Library — test what users see, not implementation details
- Mock TanStack Query with `@tanstack/react-query`'s `QueryClientProvider` wrapping test renders
- Mock Zustand stores by resetting state in `beforeEach`
- No snapshot tests — they break constantly and test nothing meaningful
- File naming: co-locate tests with components: `ComponentName.test.tsx`

### Mobile (Jest + React Native Testing Library)
- Test runner: Jest (Expo preset)
- Same RTL philosophy as web — test rendered output and user interactions
- Mock `expo-router` navigation in tests
- File naming: co-located, `ComponentName.test.tsx`
