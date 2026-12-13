# Feature Spec: Priority Filter & CSV Export

- **Status:** Approved (Human Gate 1 Passed)
- **Owner:** Product Manager
- **Spec Grade:** 96 / 100
- **Target Branch:** `feat/priority-filter-csv-export`

## 1. Problem & Goal

Users managing items on the AI-Native Factory Board can currently filter only by lifecycle stage and title search. During triage and stakeholder reviews, PMs and engineers frequently need to:

1. Isolate urgent work by priority (for example, viewing only `P0` blockers across stages or within a single stage).
2. Export the currently filtered work items as a CSV file for spreadsheet analysis, reporting, or sharing outside the app.

**Goal:** Add composable priority filtering (`All`, `P0`, `P1`, `P2`) and one-click RFC 4180-compliant CSV export of visible items while preserving strict architecture layering, Light/Dark theme parity, accessibility, and ≥ 80% test coverage.

## 2. User Stories

- As a PM triaging urgent work, I can select a priority (`All Priorities`, `P0`, `P1`, `P2`) in the toolbar so the board immediately narrows to matching items alongside any active stage tab and search query.
- As a PM preparing a status readout, I can click **Export CSV** to download a spreadsheet-ready `.csv` file containing the exact items currently visible under my active filters.
- As a keyboard or screen-reader user, I can focus, operate, and understand both controls via semantic HTML and clear ARIA labels in both Light and Dark themes.

## 3. Testable Acceptance Criteria

1. **AC-1 · Priority Filter Control:** The board toolbar renders a `<select aria-label="Filter by priority">` with options `All Priorities` (`all`, default), `P0`, `P1`, and `P2`.
2. **AC-2 · Composable AND Filtering:** `filterWorkItems(items, stageFilter, query, priorityFilter = 'all')` combines stage, priority, and case-insensitive title search using logical `AND`. Omitting `priorityFilter` defaults to `'all'` for backward compatibility.
3. **AC-3 · Metrics vs. Visible Count Clarity:** `MetricsBar` continues to reflect total board counts across all items so global progress remains clear, while the export button displays the visible count (`Export CSV (M)`), making export scope unambiguous.
4. **AC-4 · RFC 4180 CSV Serialization + Formula Safety:** A pure utility in `src/lib/csvExport.ts` produces UTF-8 CSV (with UTF-8 BOM `\uFEFF` for Excel compatibility), header `id,title,stage,priority,owner,createdAt` (using canonical values `spec | build | review | shipped` for `stage` and `human | agent` for `owner`), CRLF (`\r\n`) row separators, proper double-quote escaping for commas/quotes/newlines, and spreadsheet formula-injection neutralization (cells beginning with optional whitespace followed by `=`, `+`, `-`, `@`, `\t`, or `\r` are prefixed with `'`).
5. **AC-5 · Download Behavior & Cleanup:** Clicking `Export CSV (M)` downloads `factory-board-items.csv` (`text/csv;charset=utf-8;`) via `Blob` + `URL.createObjectURL` and immediately calls `URL.revokeObjectURL` to avoid memory leaks.
6. **AC-6 · Empty Filtered View Guard:** When `visibleItems.length === 0`, the `Export CSV (0)` button is disabled (`disabled` attribute) and does not trigger a download; the existing `role="status"` empty state remains visible.
7. **AC-7 · Theme, Accessibility & Responsive Parity:** Controls consume only semantic tokens from `src/styles/tokens.css`, retain `:focus-visible` outlines, wrap cleanly at `<= 760px`, and pass Playwright Light & Dark visual snapshot checks.

## 4. Edge Cases & Failure States

- **Special CSV characters in titles:** Titles containing commas (`Fix auth, billing`), double quotes (`Audit "dark" tokens`), or newlines must remain intact in a single CSV cell when opened in Excel or Google Sheets.
- **CSV formula injection:** Malicious or incidental titles starting with `=`, `+`, `-`, or `@` (e.g., `=HYPERLINK(...)` or `-1 blocker`) must be safely prefixed with `'` so spreadsheet software treats them as plain text.
- **Unicode titles:** Non-ASCII titles (accented characters, CJK, emoji) must render without mojibake in Excel via the leading UTF-8 BOM.
- **Dynamic mutations under active filter:** Adding a new `P0` item while filtered to `P0` immediately appends it to the visible list and increments `Export CSV (M)`; removing the last matching item disables the export button and shows the empty state.
- **Zero-row export guard:** Attempting to click the disabled export button produces no file download and no console errors.

## 5. Non-Goals

- Multi-select priority filters (e.g., `P0 + P1` simultaneously); single-select keeps the toolbar minimal.
- CSV import/upload or binary `.xlsx` generation.
- Persisting active filter selections to `localStorage` or URL query parameters.
- Custom CSV column picker or custom filename prompt.

## 6. Architecture & Layer Alignment

Per `docs/architecture.md`:

- `src/lib/workItemUtils.ts` — pure filter update (`filterWorkItems`).
- `src/lib/csvExport.ts` — pure CSV serialization (`escapeCsvCell`, `serializeWorkItemsToCsv`) + browser download helper (`downloadCsv`).
- `src/features/board/FactoryBoard.tsx` & `src/styles/app.css` — toolbar UI wiring using existing semantic tokens (`src/styles/tokens.css`).

## 7. Verification Plan

- **Unit tests (`src/lib/workItemUtils.test.ts`, `src/lib/csvExport.test.ts`):**
  - Priority-only and combined Stage + Priority + Search `AND` filtering.
  - CSV header, CRLF endings, UTF-8 BOM, comma/quote/newline escaping, formula-injection neutralization (`=`, `+`, `-`, `@`), empty array serialization, and `URL.revokeObjectURL` cleanup.
- **Component tests (`src/features/board/FactoryBoard.test.tsx`):**
  - Selecting each priority option, combining with stage/search, verifying `Export CSV (M)` count updates and disabled state at `0`, and verifying download trigger on click.
- **E2E & Visual Regression (`e2e/board.spec.ts`):**
  - End-to-end Playwright test filtering by `P0`, awaiting `page.waitForEvent('download')`, verifying filename `factory-board-items.csv` and downloaded CSV content.
  - Updated Light & Dark visual baselines (`board-light-*.png`, `board-dark-*.png`) explicitly flagged for Human-in-the-Loop (HITL) inspection in the PR.
