---
name: grade-spec
description: >
  Score a feature specification out of 100 across clarity, testability, edge cases, scope
  discipline, and verification readiness. Blocks handoff below 85/100.
---

# Grade Spec

Evaluate a feature specification objectively so downstream coding agents receive unambiguous requirements.

## Inputs

- `$ARGUMENTS`: Path to a spec file (e.g., `docs/specs/my-feature.spec.md`).

## Grading Rubric (100 Points Total)

| Dimension                    | Weight | What earns full marks                                                                |
| ---------------------------- | ------ | ------------------------------------------------------------------------------------ |
| Problem & User Value         | 20     | Clear user problem, target persona, and expected outcome                             |
| Testable Acceptance Criteria | 25     | Every criterion is concrete and verifiable by automated tests or direct inspection   |
| Edge Cases & Error States    | 20     | Empty states, invalid inputs, failure alerts, and boundary conditions covered        |
| Scope & Non-Goals            | 15     | Explicit non-goals prevent agent scope creep                                         |
| Verification & UX/A11y Plan  | 20     | Unit/E2E/visual verification plan, accessibility and Light/Dark theme considerations |

## Workflow

1. Read the target spec file completely alongside `docs/architecture.md` and `docs/testing.md`.
2. Dispatch or apply the `product-spec-critic` perspective to audit every rubric category.
3. Score each category, compute the total out of 100, and classify:
   - **≥ 85**: `PASS — Ready for execution planning`
   - **< 85**: `REVISE — Blocking gaps must be fixed before planning`
4. List specific, actionable edits for every point deducted.
