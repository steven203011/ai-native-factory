# Execution Plan: Priority Filter & CSV Export

- **Linked Spec:** [docs/specs/priority-filter-and-csv-export.spec.md](../specs/priority-filter-and-csv-export.spec.md)
- **Status:** Approved (Human Gate 2 Passed)
- **Plan Grade:** 99 / 100
- **Target Branch Pattern:** One focused PR per task (≤ 200 changed lines each)

## Dependency Graph

```text
T1 (Priority filter pure logic)  ──┐
                                   ├──► T3 (Toolbar UI + component tests + Playwright E2E & visual baselines)
T2 (CSV export pure utility)     ──┘
```

- **Parallelizable batch:** `T1` and `T2` touch disjoint files in `src/lib/` with zero visual impact and zero cross-dependencies.
- **Atomic UI + E2E integration:** `T3` wires `T1` + `T2` into `FactoryBoard`, adds component + Playwright download E2E tests, and updates Light/Dark visual baselines together so every PR keeps `main` 100% green across all merge-blocking CI gates.

---

## Tasks

### T1 · Extend `filterWorkItems` with Composable Priority Filtering

- **Covers Spec Criteria:** AC-2
- **Dependencies:** None (parallelizable with T2)
- **Estimated Diff Size:** ~50 lines
- **Auto-Fix Safe:** Yes (`auto-fix`, `enhancement`)
- **Goal:** Add an optional `priorityFilter: Priority | 'all' = 'all'` fourth parameter to `filterWorkItems` so stage, priority, and title search combine with logical `AND` while preserving backward compatibility for existing callers.
- **Target Files:**
  - `src/lib/workItemUtils.ts`
  - `src/lib/workItemUtils.test.ts`
- **Verification Command:**
  - `npm run validate`

---

### T2 · Implement Pure RFC 4180 CSV Serializer & Download Utility

- **Covers Spec Criteria:** AC-4, AC-5
- **Dependencies:** None (parallelizable with T1)
- **Estimated Diff Size:** ~150 lines
- **Auto-Fix Safe:** Yes (`auto-fix`, `enhancement`)
- **Goal:** Create `src/lib/csvExport.ts` exporting pure functions `escapeCsvCell` and `serializeWorkItemsToCsv` (UTF-8 BOM `\uFEFF`, header `id,title,stage,priority,owner,createdAt`, canonical `stage`/`owner` keys, CRLF row endings, quote/comma/newline escaping, and formula-injection neutralization for leading `=`, `+`, `-`, `@`, `\t`, `\r` including after leading spaces) plus `downloadWorkItemsCsv(items, filename = 'factory-board-items.csv')` with guaranteed `URL.revokeObjectURL` cleanup.
- **Target Files:**
  - `src/lib/csvExport.ts`
  - `src/lib/csvExport.test.ts`
- **Verification Command:**
  - `npm run validate`

---

### T3 · Wire Priority Filter & CSV Export UI, E2E Download Test & Visual Baselines

- **Covers Spec Criteria:** AC-1, AC-2, AC-3, AC-5, AC-6, AC-7
- **Dependencies:** T1, T2
- **Estimated Diff Size:** ~190 code lines + 4 visual snapshot PNGs (HITL visual sign-off required)
- **Auto-Fix Safe:** Semi-autonomous (`auto-fix`, `enhancement` — agent opens Draft PR; human **must** inspect rendered Light/Dark screenshot diffs per the HITL gate before merging)
- **Goal:**
  1. Add `<select aria-label="Filter by priority">` (`All Priorities`, `P0`, `P1`, `P2`) and `Export CSV (M)` button (disabled when `visibleItems.length === 0`) to `.toolbar` in `FactoryBoard`, styled exclusively via `src/styles/tokens.css` tokens and wrapping cleanly at `<= 760px`.
  2. Add React Testing Library tests covering priority filtering, combined `AND` filters, live mutations under active filter, disabled button at 0 items, and export invocation.
  3. Add a Playwright E2E test in `e2e/board.spec.ts` filtering by `P0`, awaiting `page.waitForEvent('download')`, asserting filename `factory-board-items.csv` and filtered CSV contents, and updating Light/Dark visual baselines (`win32` + `linux`).
- **Target Files:**
  - `src/features/board/FactoryBoard.tsx`
  - `src/styles/app.css`
  - `src/features/board/FactoryBoard.test.tsx`
  - `e2e/board.spec.ts`
  - `e2e/__snapshots__/board-light-win32.png`
  - `e2e/__snapshots__/board-dark-win32.png`
  - `e2e/__snapshots__/board-light-linux.png`
  - `e2e/__snapshots__/board-dark-linux.png`
- **Verification Command:**
  - `npm run validate && npm run test:e2e`

---

## Spec Acceptance Criteria Traceability

| Spec Criterion                           | Covered By |
| ---------------------------------------- | ---------- |
| AC-1 · Priority Filter Control           | T3         |
| AC-2 · Composable AND Filtering          | T1, T3     |
| AC-3 · Metrics vs. Visible Count Clarity | T3         |
| AC-4 · RFC 4180 CSV + Formula Safety     | T2         |
| AC-5 · Download Behavior & Cleanup       | T2, T3     |
| AC-6 · Empty Filtered View Guard         | T3         |
| AC-7 · Theme, A11y & Responsive Parity   | T3         |
