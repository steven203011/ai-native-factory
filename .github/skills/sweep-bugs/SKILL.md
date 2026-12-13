---
name: sweep-bugs
description: >
  Scan open bug and auto-fix GitHub Issues, ground each report in the codebase, classify into
  ready-for-autofix vs needs-human-input, and optionally dispatch /auto-fix-issue for safe items.
---

# Sweep Bugs

Systematically drain the bug backlog by separating clear, reproducible fixes from ambiguous product decisions.

## Inputs

- Optional flags in `$ARGUMENTS`: `--dry-run` (triage only, do not open PRs), `--limit <N>` (default `3`).

## Workflow

1. **Fetch candidate open issues**:
   - `gh issue list --state open --label bug --json number,title,body,labels --limit 20`
   - Also check issues labeled `auto-fix` without an open linked PR.
2. **Ground each issue in the codebase**:
   - Locate the relevant files in `src/`, `e2e/`, or `scripts/`.
   - Attempt to reproduce the issue or verify the defect from source.
3. **Classify every issue**:
   - **`ready-for-autofix`**: Root cause is clear, reproduction/test path is obvious, and change is low-risk/well-scoped.
   - **`needs-human-input`**: Ambiguous expected behavior, missing repro steps, or high-risk architectural/product trade-off.
4. **Act**:
   - For `needs-human-input` issues, post a concise clarifying question and add the `needs-human-input` label.
   - If `--dry-run` is set, output a triage summary table and stop.
   - Otherwise, process up to `--limit` (default 3) `ready-for-autofix` issues sequentially (or in isolated worktrees) via `/auto-fix-issue <N>`.
5. **Summary Report**:
   - List triaged issues, Draft PR URLs opened, and issues awaiting human clarification.

## Guardrails

- Respect the cap (`--limit`) so a single sweep never floods the repo with unreviewed PRs.
- Never approve or merge any PR opened during a sweep.
