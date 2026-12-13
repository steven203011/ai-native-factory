---
name: push
description: >
  Sanctioned publish gate for pushing a branch and opening or updating a GitHub Pull Request.
  Verifies branch safety, commit hygiene, and passing validation before remote push.
---

# Push

The single controlled exit gate from local development to GitHub Pull Request.

## Inputs

- Optional flags in `$ARGUMENTS`: `--draft` (open as Draft PR), `--title "..."`.

## Pre-Push Checklist (All Required)

1. **Verify branch is NOT `main`**: Run `git branch --show-current`. Abort immediately if on `main`.
2. **Verify clean diff hygiene**: Inspect `git status` and `git diff --stat main...HEAD`. Ensure no accidental secrets, `.env` files, temp files, or unintended formatting churn.
3. **Run full local validation**: Execute `npm run validate`. If any gate fails, stop and fix before pushing.
4. **Check Conventional Commit format**: Ensure commit messages follow `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, or `chore:`.
5. **Check PR size**: Note total added/deleted lines. If > 500 lines (excluding lockfiles/snapshots), explain why it cannot be split cleanly in the PR description.

## Publish Steps

1. Push the branch: `git push -u origin <current-branch>`.
2. Check if a PR already exists for this branch: `gh pr view --json url,number 2>/dev/null`.
3. If no PR exists, create one using `gh pr create` (with `--draft` if requested) containing:
   - Summary of user-facing or engineering change
   - Linked Issue (`Closes #<N>` if applicable)
   - Validation checklist (`npm run validate`, E2E/visual status)
   - Explicit HITL callout if docs, workflows, or visual snapshots changed
4. Return the PR URL and remind the user that human review & merge are required.

## Hard Rules

- Never force-push `main`.
- Never call `gh pr review --approve` or `gh pr merge`.
