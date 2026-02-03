# Cartpanda — Front-end Engineer Practical Test

This repo contains:
- Part 1: **Basic Upsell Funnel Builder** (visual editor only)
- Part 2: **Modern Dashboard Architecture** written answer (below)

## Part 1 — Funnel Builder (MVP)

### Features implemented
- Pannable canvas + draggable nodes (React Flow)
- Palette (left sidebar) to drag node templates onto the canvas
- Directed connections (edges) between nodes with arrows
- Basic funnel rules:
  - **Thank You** cannot have outgoing connections (blocked via connection validation)
  - **Sales Page** should have exactly **1** outgoing connection (allowed, but **warned** if invalid)
  - **Upsell N / Downsell N** titles auto-increment on add
- Persistence:
  - Auto-saves to `localStorage`
  - Export JSON (copy + download)
  - Import JSON (paste + apply)

### Run locally

Node is managed via `nvm`. This project is built with **Node v24.12.0**.

```bash
# load nvm in your shell (if needed), then:
nvm use 24.12.0

npm install
npm run dev
```

Build/lint:

```bash
npm run build
npm run lint
```

### Architecture decisions (why it’s structured this way)

The main goal is to keep the UI code clean while keeping “funnel rules” centralized and easy to evolve.

- `src/features/funnel/model/*`: domain types + rules
  - `rules.ts`: warnings + constraints (Sales outgoing rule, orphan detection, Thank You outgoing constraint via `canHaveOutgoing`)
  - `labels.ts`: deterministic auto-title logic for Upsell/Downsell
- `src/features/funnel/persistence/storage.ts`: localStorage + import/export JSON (single responsibility)
- `src/features/funnel/ui/*`: UI components
  - `Palette.tsx`: drag source (node templates)
  - `Canvas.tsx`: React Flow wiring (drop-to-create, connect, node/edge change handlers)
  - `ui/nodes/*`: one component per node type; visually consistent via `BaseNode`
- `src/shared/*`: small reusable bits (button + “log once” hook)

### Accessibility notes
- Palette items are keyboard focusable (via `tabIndex=0`) and have `aria-label` for the drag intent.
- Export/Import dialogs use `role="dialog"` + `aria-modal="true"` and keep controls as native buttons/textarea.
- Warnings are exposed via a `role="status"` region.

### Tradeoffs / what I’d improve next
- Add explicit node deletion + edge deletion (quick UX win)
- Add undo/redo (React Flow supports patterns for this)
- Improve keyboard-only usability for connecting nodes (not only mouse)
- Stronger import validation (e.g., runtime schema validation) + better error surfaces
- Mini-map + snap-to-grid + zoom controls customization

---

## Part 2 — Modern Dashboard Architecture (1–2 pages)

### 1) Architecture (routes/pages, shared UI, feature modules)

I’d structure the dashboard around **feature modules** that own their slice end-to-end: route(s), page(s), server-state queries, client-state, UI components, and tests. The primary goal is to keep “what changes together” co-located, while keeping shared concerns truly shared.

High-level structure (React + TypeScript example):
- `src/app/`: app shell, route config, global providers (theme, query client, i18n), error boundaries
- `src/features/<domain>/`: “vertical slices” (funnels, orders, customers, subscriptions, analytics, settings)
  - `routes.tsx`: feature-owned route definitions (exported into app router)
  - `api/`: typed fetchers + runtime validation at boundary
  - `components/`: feature-scoped UI (tables, filters, drawers)
  - `state/`: local UI state (filters, view prefs) where appropriate
- `src/shared/`: primitives + cross-cutting concerns (design system components, utils, telemetry)

This avoids spaghetti by preventing the common failure mode of dumping everything into `components/` or `utils/`. If a component is only used by “Orders”, it lives in Orders. If it’s used by many features, it graduates into `shared/` with a clear API contract.

### 2) Design system (build vs buy, enforcing consistency)

I’d strongly prefer adopting a proven base (buy) and layering a Cartpanda-specific system on top (build):
- Start with a headless accessible foundation (or a mature component library) and standardize:
  - tokens (colors, spacing, typography, radii)
  - interaction patterns (menus, dialogs, toasts, empty states)
  - consistent layout primitives (page shells, sections, side panels)

Enforcement mechanisms:
- “Approved components only” rule: feature teams use DS components for inputs/tables/dialogs by default.
- Tokens are the only way to style (no one-off pixel values).
- Accessibility requirements baked into components (focus management, ARIA patterns, keyboard interactions).

### 3) Data fetching + state (server vs client, loading/error/empty, tables)

I separate **server state** from **client UI state**:
- Server state: cached, deduped, retryable, invalidatable. Treat it as “remote truth”.
- Client state: transient UI state like selected rows, open/closed drawers, local draft edits.

For tables (orders/customers):
- Filters/sorts/pagination are URL-driven (shareable links, back button works).
- Query keys include filters/sorts/pagination so caching is reliable.
- Standardize list-page states:
  - skeleton loading
  - error with retry
  - empty with “how to get data” hint
  - partial data warning when applicable

### 4) Performance (splitting, virtualization, rerenders, instrumentation)

Foundations:
- Route-level code splitting (each feature loads only when needed).
- Virtualize large tables/lists (orders/customers) to keep DOM small.
- Memoize expensive derived data; keep render trees shallow.
- Use “data-down, actions-up” patterns to avoid prop-drilling chaos.

Instrumentation:
- Track Core Web Vitals + route transition timings.
- Add custom marks for “table interactive” (TTI for critical pages).
- Monitor slow queries / API response sizes; regressions should be visible in dashboards, not discovered by users.

### 5) DX & scaling to a team (onboarding, conventions, preventing one-offs)

Scaling depends on conventions + tooling, not heroics:
- Strong lint/format rules + pre-commit checks (consistent imports, no unused exports, etc.)
- “Reference implementations” (golden paths): one well-built feature module becomes the template for new ones.
- PR templates that ask explicitly: “a11y considerations?”, “loading/error/empty states?”, “telemetry?”
- Component guidelines for when something belongs in `shared/` vs feature-local.
- Storybook (or similar) for DS components + visual regression (optional but powerful at scale).

### 6) Testing strategy (unit vs integration vs E2E)

Minimum to move fast safely:
- Unit tests: pure utilities and domain rules (formatters, validation, selectors)
- Integration tests: critical feature flows (create funnel, edit settings, permissions boundaries)
- E2E: “money paths” (checkout admin workflows, refunds/disputes) on CI nightly + pre-release

The key is to test behaviors, not implementation details, and to keep flake low so the suite stays trusted.

### 7) Release & quality (flags, rollouts, monitoring)

Ship fast but safe:
- Feature flags for risky/large work; keep flags short-lived to avoid permanent complexity
- Staged rollouts (internal → small % → full)
- Error monitoring + session replay for debugging high-impact issues
- Automated smoke tests post-deploy (health checks + key routes)

This combination prevents “big rewrite traps” by making improvements incremental, observable, and reversible.
