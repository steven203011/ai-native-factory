---
name: deliberate
description: >
  Structured multi-agent adjudication engine that filters raw code-review findings into
  KEEP, WITHDRAW, or ESCALATE verdicts using explicit evidence and human-approved precedents.
---

# Deliberate

Prevent review spam and noisy nitpicks by testing every finding against evidence, scope rules, and team precedents.

## Inputs

- A list of raw findings from `/code-review` (or another multi-agent sweep), each containing `specialist`, `severity`, `file:line`, `issue`, and `suggested fix`.

## Workflow

1. **Load precedents**: Read `.github/skills/deliberate/precedents.md` — human-approved rules capturing past overrides and intentional repo conventions.
2. **Deduplicate**: Merge overlapping findings raised by multiple specialists on the same root cause.
3. **Evaluate each candidate finding** against 4 checks:
   - **Grounded?** Does the exact referenced `file:line` actually exhibit the issue?
   - **In scope?** For targeted PRs, was this introduced by the PR rather than pre-existing debt?
   - **Consequential?** Would leaving it unfixed cause a real bug, security risk, a11y barrier, test gap, or architecture drift?
   - **Precedent-compliant?** Does `precedents.md` already mark this pattern as intentional?
4. **Assign one verdict per finding**:
   - **`KEEP`**: Grounded, in-scope, and consequential — fix it.
   - **`WITHDRAW`**: Unverified, pre-existing out-of-scope, stylistic nitpick, or overridden by `precedents.md`.
   - **`ESCALATE`**: Real product/UX/risk trade-off with no single clear engineering answer — ask a human.
5. Output a concise verdict table (`ID | Verdict | Specialist | Location | Rationale`).

## Guardrails

- Never silently edit `precedents.md`. New precedents are only proposed via `/pr-learn` and added after explicit human approval.
