---
name: implement-task
description: >
  Implement a task from an approved execution plan or GitHub Issue on a dedicated branch, write
  tests, run local validation and multi-agent self-review, and open a Draft PR via /push.
---

# Implement Task

Execute Stage 2 for planned work: **Task/Issue → Validated Draft PR**.

## Inputs

- `$ARGUMENTS`: Execution plan task ID (e.g., `docs/execution-plans/export.plan.md T2`) or GitHub Issue number (e.g., `#12`).

## Workflow

1. **Load full context**: Read `AGENTS.md`, `docs/architecture.md`, `docs/golden-principles.md`, `docs/testing.md`, and the target plan/issue.
2. **Propose PR breakdown & pause for human check** (when interactive): State the branch name, files to create/edit, and tests to add. Confirm the diff stays focused (ideally ≤ 300 lines).
3. **Create a feature branch**: `git checkout -b feat/<short-name>` (or `fix/<short-name>`). Never commit to `main`.
4. **Implement cleanly**:
   - Put pure domain logic in `src/lib/` first with unit tests.
   - Keep UI components token-based (`src/styles/tokens.css`) and keyboard/ARIA accessible.
   - Update docs if commands, architecture, or behavior changed.
5. **Validate locally**:
   - Run `npm run validate` and confirm zero errors and ≥ 80% coverage.
   - Run `npm run test:e2e` if UI behavior or styles changed. If visual snapshots changed intentionally, note them clearly for human HITL review.
6. **Local self-review**: Run `/code-review` on your branch diff (`git diff main...HEAD`) and fix any `KEEP` findings.
7. **Publish**: Invoke `/push` to push the branch and open a Draft PR referencing `Closes #<issue>` when applicable.

## Guardrails

- Never approve or merge the PR.
- Never lower coverage thresholds or delete failing tests to make CI pass.
