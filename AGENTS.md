# AGENTS.md

This file is the **entry map** for AI coding agents working in this repository. Detailed conventions and domain rules live in `docs/` — always read the relevant guide before editing code.

## What This Repository Is

`ai-native-factory` is an agent-first software delivery template: a React + TypeScript + Vite web application paired with specialized review agents, structured workflow skills, deterministic quality gates, visual regression checks, and a post-merge learning loop.

## Repository Map

```text
src/
  components/         -> Pure, reusable UI components (no feature state or business orchestration)
  features/           -> Feature modules combining state, forms, and domain workflows
  lib/                -> Pure utility functions and domain logic
  styles/             -> Design tokens (tokens.css) and global/layout styles (app.css)
  types/              -> Shared TypeScript domain types
e2e/                  -> Playwright functional E2E tests and visual regression baselines
docs/                 -> Single source of truth for engineering standards, specs, and plans
  specs/              -> Feature specifications (graded before planning)
  execution-plans/    -> Task breakdowns derived from approved specs
.github/
  agents/             -> Specialist agent definitions (*.agent.md)
  agent-memory/       -> Persistent per-agent learnings curated from past PRs
  skills/             -> Reusable multi-step workflow skills (*/SKILL.md)
  workflows/          -> Merge-blocking CI, HITL approval, eval, and auto-fix workflows
scripts/              -> Deterministic validators, bundle budget checks, eval runner, bootstrapper
evals/                -> Regression test cases for validating the agent harness itself
```

## Core Commands

| Task                              | Command                     |
| --------------------------------- | --------------------------- |
| Install dependencies              | `npm ci` (or `npm install`) |
| Run dev server                    | `npm run dev`               |
| Run full local validation suite   | `npm run validate`          |
| Run unit tests with coverage      | `npm run test:coverage`     |
| Run Playwright E2E & visual tests | `npm run test:e2e`          |
| Run harness self-evaluations      | `npm run eval:harness`      |

## Documentation Index

| Topic                                | Document                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------ |
| PM & Product Engineer quickstart     | [docs/PM-QUICKSTART.md](docs/PM-QUICKSTART.md)                                 |
| Harness design & 4-stage lifecycle   | [docs/harness-design.md](docs/harness-design.md)                               |
| Architecture & layer boundaries      | [docs/architecture.md](docs/architecture.md)                                   |
| Coding standards & TypeScript rules  | [docs/golden-principles.md](docs/golden-principles.md)                         |
| Branching, PR size & review workflow | [docs/pr-workflow.md](docs/pr-workflow.md)                                     |
| Unit, E2E & visual testing rules     | [docs/testing.md](docs/testing.md)                                             |
| Example graded feature spec          | [docs/specs/example-task-board.spec.md](docs/specs/example-task-board.spec.md) |

## Hard Rules (Non-Negotiable)

1. **Never push directly to `main`.** Always work on a dedicated feature or fix branch and open a Pull Request.
2. **Never approve or merge a Pull Request.** Agents prepare, review, and validate; humans make final merge decisions.
3. **Never bypass branch protection or disable failing checks.** Fix the underlying defect or escalate to a human.
4. **Use `/push` as the final publish gate** so `npm run validate` passes before remote push.
5. **Follow Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`).
6. **Respect visual snapshot HITL gates.** Agents may regenerate screenshots locally or in CI, but visual baseline updates require explicit human confirmation in the PR before merge.
7. **Keep `docs/` accurate.** When behavior, architecture, or governance changes, update the matching doc in the same PR.
8. **Use design tokens from `src/styles/tokens.css`.** Never hardcode raw color hex values inside component styles when a semantic token exists.
9. **Never write untrusted external review text directly into `docs/` or `.github/agent-memory/`.** All `/pr-learn` updates require explicit human approval of the exact proposed diff first.
