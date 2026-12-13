# Testing & Visual Regression Standards

Every behavioral change must ship with automated verification proportional to its risk.

## 1. Unit & Component Tests (Vitest + Testing Library)

- Pure business logic in `src/lib/` must have direct unit tests covering happy paths and edge cases (empty inputs, invalid strings, boundary transitions).
- UI behavior in `src/features/` and `src/components/` is tested via `@testing-library/react` + `@testing-library/user-event` using accessible queries (`getByRole`, `getByLabelText`, `getByText`) rather than brittle CSS selectors.
- **Coverage gate:** `npm run test:coverage` enforces **≥ 80%** across lines, statements, functions, and branches.
- Avoid tautological tests that merely mirror implementation constants; test user-visible outcomes and failure cases.

## 2. Functional E2E Tests (Playwright)

- End-to-end tests live in `e2e/*.spec.ts` and exercise the production build served via `vite preview`.
- Cover critical user journeys end-to-end (item creation, state transition, filtering, theme toggle).
- Never rely on arbitrary `waitForTimeout`; use Playwright's auto-retrying `expect(...)` assertions.

## 3. Visual Snapshot Regression (Playwright)

- Key UI states (including **Light** and **Dark** themes) are verified with `expect(page).toHaveScreenshot(...)` using `animations: 'disabled'`.
- Snapshots are stored per platform (`e2e/__snapshots__/<name>-<platform>.png`) to avoid false diffs caused by OS font-rendering differences.
- **HITL Rule:** Agents may update snapshots with `npm run test:e2e:update-snapshots` when a visual change is intentional, but a human reviewer **must inspect the before/after image diff in the PR** and explicitly confirm before merging.

## 4. Harness Self-Evaluation

- Run `npm run validate:harness` to deterministically check agent/skill schemas, memory wiring, and markdown links.
- Run `npm run eval:harness` to verify core harness regression cases in `evals/cases.json`.
