---
name: implement-change
description: >
  Implement a small, well-scoped ad-hoc change or bug fix without a formal multi-task execution
  plan, while still honoring branch safety, tests, validation, and review gates.
---

# Implement Change

Fast path for focused improvements or fixes (typically 1–5 files, ≤ 200 changed lines).

## Inputs

- `$ARGUMENTS`: Plain-language description of the desired change or fix.

## Workflow

1. Read `AGENTS.md` and inspect the relevant code paths before editing.
2. If the request turns out to be large or ambiguous (likely > 400 lines or touching core architecture), recommend switching to `/start-feature` instead.
3. Create a dedicated branch (`feat/...`, `fix/...`, `docs/...`, or `chore/...`).
4. Apply minimal, surgical edits adhering to `docs/golden-principles.md`.
5. Add or update focused tests covering the new or fixed behavior (and its edge cases).
6. Run `npm run validate` (plus `npm run test:e2e` for UI changes).
7. Run a quick `/code-review` on the diff, resolve any `KEEP` findings, and hand off to `/push`.
