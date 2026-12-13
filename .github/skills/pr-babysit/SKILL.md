---
name: pr-babysit
description: >
  Drive an open Pull Request through multi-agent review, automated CI fixes, and review-thread
  resolution until all automated checks are green and remaining human decisions are clearly surfaced.
---

# PR Babysit

Automate the tedious PR stabilization loop so humans spend their time on real decisions instead of chasing lint errors and CI logs.

## Inputs

- `$ARGUMENTS`: PR number (e.g., `42`). If omitted, detect the current branch's PR via `gh pr view --json number`.

## Workflow (Iterative Loop, Max 3 Passes per Run)

1. **Inspect PR state**:
   - `gh pr view <N> --json number,title,state,mergeable,headRefName,statusCheckRollup,reviewDecision`
   - Fetch open review comments via `gh api repos/{owner}/{repo}/pulls/<N>/comments --paginate`.
2. **Resolve merge conflicts** (if `mergeable == CONFLICTING`):
   - Fetch `origin/main`, rebase or merge cleanly, re-run `npm run validate`, and push via `/push`.
3. **Fix failing CI checks** (if any check in `statusCheckRollup` failed):
   - Invoke `/fix-ci <N>` to diagnose and repair failing deterministic gates.
4. **Address review comments**:
   - Run `/code-review <N>` (which runs `/deliberate`) if no specialist panel pass has run on the latest commit.
   - Fix every `KEEP` finding and every valid human review comment.
   - Collect all `ESCALATE` items and HITL attestation items (e.g., visual snapshot updates, workflow/governance edits).
5. **Re-validate & push**:
   - Run `npm run validate` (and `npm run test:e2e` if UI changed).
   - Push updates via `/push`.
6. **Exit condition & honest status report**:
   - Report exact CI check statuses, fixed items, unresolved `ESCALATE` decisions needing human input, and any HITL checklist items.
   - Never claim "ready to merge" if any CI check is still red or pending, or if an `ESCALATE` item is unanswered.

## Guardrails

- Never approve or merge the PR.
- Stop and surface to the human after 3 failed repair passes on the same error rather than looping endlessly.
