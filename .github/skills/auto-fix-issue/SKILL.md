---
name: auto-fix-issue
description: >
  Autonomously triage a GitHub Issue, assess whether unattended execution is safe, implement the
  fix with tests, validate locally, and open a Draft PR for human review and merge.
---

# Auto-Fix Issue

Turn a labeled GitHub Issue into a review-ready Draft PR — safely and transparently.

## Inputs

- `$ARGUMENTS`: GitHub Issue number (e.g., `14`).

## Workflow

### Step 1: Read & Ground the Issue

1. Fetch issue details: `gh issue view <N> --json number,title,body,labels,comments`.
2. Inspect the referenced files and reproduce the bug or verify the gap locally.

### Step 2: Autonomous Safety Gate (Mandatory)

Evaluate whether this issue is **SAFE** for autonomous implementation. Mark as **UNSAFE** and stop if ANY apply:

- Product intent or acceptance criteria are ambiguous or contradictory.
- Requires breaking API/data-model migrations, secret/auth changes, or modifying `.github/workflows/` permissions.
- Requires a major UI redesign without a spec or visual reference.

If **UNSAFE**:

- Add label `needs-human-input` via `gh issue edit <N> --add-label needs-human-input`.
- Post a concise comment listing the exact questions needed to unblock, and exit without opening a PR.

### Step 3: Plan, Implement & Verify

1. Create branch `fix/issue-<N>-<short-slug>` (or `feat/issue-<N>-<short-slug>`).
2. Implement the fix following `docs/architecture.md` and `docs/golden-principles.md`.
3. Add a regression test that fails without the fix and passes with it.
4. Run `npm run validate` (and `npm run test:e2e` for UI changes).
5. Run `/code-review` locally on `git diff main...HEAD` and resolve all `KEEP` findings.

### Step 4: Open Draft PR

1. Invoke `/push --draft` with PR body including `Closes #<N>`, root cause, verification output, and any HITL notes (e.g., visual snapshot updates).
2. Leave the PR for human review and merge — **never approve or merge**.
