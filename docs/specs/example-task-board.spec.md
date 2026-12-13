# Feature Spec: AI-Native Factory Board (Reference Example)

- **Status:** Shipped (Reference Spec)
- **Owner:** Product Manager
- **Spec Grade:** 94 / 100

## 1. Problem & Goal

Product managers and engineers adopting an agent-first workflow need a simple, runnable web application inside the template repository to exercise the full delivery pipeline (unit coverage, bundle budgets, E2E flows, and Light/Dark visual regression) from day one.

## 2. User Stories

- As a PM, I can add a new feature idea or bug with priority (`P0`/`P1`/`P2`) and executor (`Agent`/`Human`) so it enters the `Spec & Plan` stage immediately.
- As a user, I can advance an item stage-by-stage (`Spec` → `Build` → `Review` → `Shipped`) or remove obsolete items.
- As a user, I can filter by lifecycle stage and search by title keyword to quickly find in-flight work.
- As a user, I can switch between Light and Dark themes with accessible contrast and consistent styling.

## 3. Acceptance Criteria

1. Submitting an empty or whitespace-only title displays an accessible validation alert (`role="alert"`) and does not add an item.
2. Adding a valid item prepends it to the list, clears the input, and increments `Total Work Items` and `In Flight`.
3. Advancing an item from `Review` to `Shipped` hides the `Advance →` button and increments `Shipped`.
4. Filtering + searching returns matching items or shows an accessible empty-state message (`role="status"`).
5. Toggling theme updates `document.documentElement[data-theme]` between `light` and `dark` and passes Playwright visual snapshot checks in both themes.

## 4. Non-Goals

- Backend database persistence or multi-user authentication (intentionally local-state only for zero-setup template demos).
- Drag-and-drop column reordering.

## 5. Verification Plan

- Unit tests: `src/lib/workItemUtils.test.ts`
- Component tests: `src/features/board/FactoryBoard.test.tsx` (≥ 80% coverage)
- E2E & Visual snapshots: `e2e/board.spec.ts` (`board-light.png`, `board-dark.png`)
