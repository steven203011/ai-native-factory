---
name: fix-ci
description: >
  Diagnose and fix failing GitHub Actions CI checks on a PR or branch using failed job logs,
  local reproduction, root-cause repair, and full local validation before pushing.
---

# Fix CI

Turn red CI checks green by fixing the actual root cause — never by weakening tests or gates.

## Inputs

- `$ARGUMENTS`: Optional PR number or GitHub Actions run ID. Defaults to the current branch's latest failed run.

## Workflow

1. **Locate failed run**:
   - `gh pr checks <N>` (or `gh run list --branch $(git branch --show-current) --limit 5`).
2. **Read failed logs**:
   - `gh run view <run-id> --log-failed`
3. **Reproduce locally first**:
   - Run the exact failing script (`npm run lint`, `npm run typecheck`, `npm run test:coverage`, `npm run validate:harness`, `npm run test:e2e`, etc.).
4. **Apply `debugger` root-cause protocol**:
   - Identify exact `file:line` and causal defect.
   - Patch the underlying code or test cleanly (never disable ESLint rules broadly, lower coverage below 80%, or skip failing tests).
5. **Verify & push**:
   - Run full `npm run validate` (plus `npm run test:e2e` if E2E failed).
   - Push via `/push` and confirm checks re-trigger cleanly.
