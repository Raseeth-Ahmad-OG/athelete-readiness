# Athlete Readiness Board

A daily triage tool for strength and conditioning coaches. Before each session it shows which athletes are at risk of overload or injury, explains why, and lets the coach record a training decision for each athlete.

## Setup

Requires Node 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit and integration tests (Vitest + Testing Library)
npm run build      # type-check and production build
```

**Demo the error states:** add `?simulateError=list` (or `detail` or `update`) to the URL.

## The problem

A coach with a 24-player squad has about 15 minutes before training to decide who trains fully, who trains with reduced load, and who rests. The data exists (session loads, morning wellness questionnaires), but it is scattered and raw. The real question is: **"Who should I worry about today, and why?"**

## The user

**A strength and conditioning coach at a professional or academy football club.** They are not a data analyst. They need a ranked list, clear warning signs, and a fast way to record a decision. Medical staff read those decisions later, so every reduction needs a reason. They often check the board on a phone at the training ground.

## What it does

| Requirement | How it's met |
|---|---|
| Primary view | Squad roster, sorted least-ready first, with risk summary tiles |
| Domain data | 24 athletes, 42 days of session load (sRPE), daily wellness scores |
| Ways to explore | Search by name, filter by risk, position and status, sort by readiness, ACWR or name, click a tile to filter, load chart |
| Detail view | `/athletes/:id`: metrics, 14-day load and ACWR chart, decision history |
| State-changing action | Set training status (Full, Modified or Rest) with a required reason, applied optimistically |
| Loading, empty and error states | Skeletons; "no matches" with a clear-filters button; retryable errors; 404 for an unknown athlete; error boundary |
| Responsive | Table on desktop, cards on phones; two-column detail view collapses to one |
| Accessibility | Semantic table with `aria-sort`, labelled controls, risk shown by text and icon as well as colour, live regions, skip link, chart text summary and data table, focus styles, reduced motion, dark mode |

## Domain model

- **Session load** = RPE (1–10) × minutes (the sRPE method).
- **ACWR** (acute:chronic workload ratio) = 7-day average load ÷ 28-day average load. The usual range is about 0.8–1.3. Above 1.5 is a spike.
- **Readiness (0–100)** = wellness score (sleep 40%, soreness 30%, fatigue 30%) minus a penalty when ACWR is outside the normal range.
- **Risk**: *High* if ACWR > 1.5 or readiness < 50. *Monitor* if ACWR is outside 0.8–1.3 or readiness < 70. Otherwise *Ready*.
- The app **suggests** a status, but the coach always decides.

All thresholds are in one object (`THRESHOLDS` in `domain/metrics.ts`) so a sports scientist could tune them.

## Architecture

```
src/
├── domain/        Pure TypeScript: types, metric formulas, filter/sort logic, labels. No React.
├── api/           Mock REST API (latency, errors, in-memory DB) + seeded data generator
├── hooks/         TanStack Query hooks (useAthletes, useAthlete, useUpdateStatus), URL filter state
├── components/    Reusable UI: Badge, StateMessage, Skeleton, ErrorBoundary
├── features/
│   ├── roster/    RosterPage (container) → SummaryTiles, Toolbar, Table / Cards
│   └── athlete/   AthletePage (lazy-loaded) → MetricGrid, LoadChart, StatusForm, CoachNotes
└── test/          Test setup and render helper
```

**Data flow:** `api` → query hooks (cache, plus metrics derived with `select`) → page containers (filter with `useMemo`) → presentational components (props only). User actions go back up through callbacks or the mutation hook.

### State management: three kinds of state, three homes

| State | Where | Why |
|---|---|---|
| Server data (athletes) | TanStack Query | Caching, loading and error states, retries and optimistic updates come built in, with no hand-written reducers |
| View state (filters, sort) | URL search params | Survives refresh and the Back button, and can be shared (`?risk=high&position=DEF`) |
| Form state (draft status, note) | Local `useState` | Belongs to one component and is thrown away on navigation |

There is no Redux or Context store, because nothing here is truly global client state.

## Key technical decisions

- **Derived data is computed, never stored.** Metrics are calculated from raw loads and wellness in the query's `select`, so they can't go out of date after an update.
- **Business logic lives in pure functions** (`domain/`). This makes it easy to unit-test and to move to a backend later.
- **Optimistic update with rollback**: the coach sees the change instantly. If saving fails, the cache is restored and an error appears.
- **The API boundary is a single file.** Swapping the mock for real `fetch` calls touches only `api/athletesApi.ts`.
- **Code splitting**: the detail page, which contains Recharts, is lazy-loaded, so the first screen doesn't download the chart library.
- **Seeded mock data**: the same squad every time, so demos and tests are reproducible.
- **URL input is validated** (`parseFilters`). A hand-edited URL can't break the view.

## Libraries

| Library | Why |
|---|---|
| React 19 + TypeScript | Required. Types document the domain and catch mistakes |
| Vite | Fast dev server and build, minimal configuration |
| TanStack Query | Industry-standard server-state handling (see above) |
| React Router | List/detail routing and URL search params for filters |
| Recharts | Composable React charts. A bar + line combo needed only a few lines |
| CSS Modules + CSS variables | Scoped styles with no runtime cost, one token file, dark mode for free |
| Vitest + Testing Library | Tests behaviour the way a user experiences it, not implementation details |

## Testing

25 tests in 4 files:
- `domain/metrics.test.ts`: ACWR, wellness and risk thresholds (table-driven), suggestions.
- `domain/filters.test.ts`: search, filter and sort; no mutation; URL validation.
- `features/roster/RosterPage.test.tsx`: loading → data, search, empty state, tile filter, error and retry.
- `features/athlete/AthletePage.test.tsx`: detail view, required reason, save, rollback on failure, 404.

## Assumptions and tradeoffs

- **ACWR is debated in sports science.** It's used here as a widely recognised screening signal, not a diagnosis, which is why the app suggests rather than decides.
- Mock data only. Dates are relative to today, and there is no authentication or multi-user conflict handling.
- Filtering happens in the browser. That's fine for one squad (~25 to 40 athletes). For a whole academy (500+) it would move to the server, with pagination.
- The note is required only when *reducing* training: a small amount of friction where it matters most.
- The mobile card view has no sort controls (it uses the URL's sort). I chose to keep the phone view simple.

## What I'd do next

1. Bulk actions: select several athletes and set them all to "Modified".
2. A server-side filter and pagination API, plus virtualised rows for large squads.
3. Role-based views (coach vs. medical staff) and an audit trail with user names.
4. Playwright end-to-end tests and automated accessibility checks (axe) in CI.
5. A trend view across weeks, plus alerts when an athlete crosses a threshold.
