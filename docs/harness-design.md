# Harness Design — 4-Stage AI-Native Operating Model

This document explains how the repository's agentic engineering harness turns raw product intent into validated, merged software while continuously improving itself.

## Core Principles

1. **Build the system that builds the app.** Every feature and bug fix is also a test case for improving docs, skills, agents, and CI checks.
2. **Automate quality, keep humans at consequential gates.** Deterministic checks run on every PR; humans own priorities, plan approval, visual sign-off, PR merging, and governance edits.
3. **Close the learning loop.** Recurring mistakes should become either a deterministic lint/test check, a concise rule in `docs/`, or a memory entry in `.github/agent-memory/<agent>/MEMORY.md`.

## The 4-Stage Lifecycle

```text
Stage 1: Intent  -> /start-feature -> /grade-spec -> /grade-plan -> /file-issue
                    [Human Gate: Approve spec & execution plan]

Stage 2: Build   -> /implement-task (or /auto-fix-issue) -> npm run validate -> /push
                    [Human Gate: Approve task breakdown & inspect running app]

Stage 3: Review  -> /code-review -> /deliberate -> /pr-babysit -> Green CI
                    [Human Gate: Resolve escalations, attest visual diffs, click Merge]

Stage 4: Learn   -> /pr-learn -> Gap analysis -> Proposed doc/memory diffs
                    [Human Gate: Approve exact insertions] -> Smarter next cycle
```

## Components of the Harness

| Layer               | Location                                       | Responsibility                                |
| ------------------- | ---------------------------------------------- | --------------------------------------------- |
| Source of truth     | `AGENTS.md`, `docs/`                           | What the team knows and enforces              |
| Specialist agents   | `.github/agents/*.agent.md`                    | Domain-focused auditing & reasoning           |
| Persistent memory   | `.github/agent-memory/*/MEMORY.md`             | Cross-session lessons per specialist          |
| Workflow skills     | `.github/skills/*/SKILL.md`                    | Repeatable multi-step operating procedures    |
| Deterministic gates | `.github/workflows/ci.yml`, `scripts/`         | Automated merge-blocking verification         |
| HITL governance     | `.github/workflows/hitl-gate.yml`              | Explicit human sign-off for sensitive changes |
| Harness evals       | `evals/cases.json`, `scripts/eval-harness.mjs` | Regression-testing the harness itself         |

## Adoption Playbook

When adopting this harness on a new or existing repo:

1. Start with one small, well-bounded workflow (e.g., `/implement-change` + `npm run validate`).
2. Measure defect rate and review signal quality.
3. Add specialized agents and automated gates as recurring failure modes emerge.
4. Connect proven workflows together (`/start-feature` -> `/auto-fix-issue` -> `/pr-babysit` -> `/pr-learn`).
