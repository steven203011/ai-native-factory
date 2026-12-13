---
name: start-feature
description: >
  Turn a raw feature idea into a graded specification, an approved execution plan, and
  actionable GitHub Issues. Use whenever starting a new feature or major enhancement.
---

# Start Feature

Drive Stage 1 of the AI-Native delivery loop: **Intent → Spec → Plan → Issues**, with explicit human approval gates before code is written.

## Inputs

- `$ARGUMENTS`: A brief or detailed description of the desired feature. If empty, ask the user for the goal, target user, and key constraints.

## Workflow

### Step 1: Discovery & Grounding

1. Read `AGENTS.md`, `docs/architecture.md`, and relevant existing files in `src/`.
2. Identify open product questions, edge cases, and non-goals.
3. Ask the user **only** high-leverage clarifying questions (max 3–5 concise questions) if requirements are genuinely ambiguous.

### Step 2: Draft & Grade the Feature Spec

1. Write `docs/specs/<kebab-feature-name>.spec.md` following the structure of `docs/specs/example-task-board.spec.md`:
   - Problem & Goal
   - User Stories
   - Testable Acceptance Criteria
   - Edge Cases & Failure States
   - Non-Goals
   - Verification Plan (Unit, E2E, Visual)
2. Invoke `/grade-spec docs/specs/<kebab-feature-name>.spec.md` (using `product-spec-critic`).
3. If score < 85, refine the spec until it scores ≥ 85.
4. **Human Gate 1:** Present the spec summary, score, and key trade-offs to the user. Wait for explicit approval before Step 3.

### Step 3: Draft & Grade the Execution Plan

1. Write `docs/execution-plans/<kebab-feature-name>.plan.md` breaking the feature into small, vertical tasks (each ideally ≤ 300 changed lines, independently testable).
2. For each task, list: `Task ID`, `Goal`, `Target Files`, `Dependencies`, and `Verification Command`.
3. Invoke `/grade-plan docs/execution-plans/<kebab-feature-name>.plan.md`. Refine until score ≥ 85.
4. **Human Gate 2:** Present the task breakdown and ask for explicit approval before filing issues.

### Step 4: File GitHub Issues

1. For each approved task, invoke `/file-issue` with clear acceptance criteria, links to the spec/plan, and the `auto-fix` label for tasks safe for autonomous execution.
2. Output a final summary table of created Issue numbers and recommended execution order.

## Guardrails

- Never skip either Human Gate.
- Never start implementing production code inside `/start-feature` unless the user explicitly asks to move straight to `/implement-task` or `/create-poc`.
