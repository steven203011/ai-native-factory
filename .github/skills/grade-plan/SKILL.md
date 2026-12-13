---
name: grade-plan
description: >
  Score an execution plan out of 100 for vertical slicing, small PR size, dependency order,
  architecture alignment, and testability. Blocks issue creation below 85/100.
---

# Grade Plan

Audit an execution plan before turning it into GitHub Issues and PRs.

## Inputs

- `$ARGUMENTS`: Path to an execution plan (e.g., `docs/execution-plans/my-feature.plan.md`).

## Grading Rubric (100 Points Total)

| Dimension                  | Weight | What earns full marks                                                                             |
| -------------------------- | ------ | ------------------------------------------------------------------------------------------------- |
| Spec Coverage              | 25     | Every acceptance criterion in the linked spec maps to at least one task                           |
| PR Size & Vertical Slicing | 25     | Each task targets ≤ 300 changed lines and leaves `main` buildable and tested                      |
| Architecture Alignment     | 20     | Respects `docs/architecture.md` layer boundaries (`types` -> `lib` -> `components` -> `features`) |
| Dependency Ordering        | 15     | No circular dependencies; parallelizable tasks are clearly identified                             |
| Verification Precision     | 15     | Each task names concrete unit/E2E/visual checks to run before push                                |

## Workflow

1. Read the plan and its linked spec under `docs/specs/`.
2. Audit with `architecture-advocate` and `unit-testing-advocate` perspectives.
3. Return a per-dimension score table, total score, verdict (`PASS` ≥ 85 vs `REVISE` < 85), and exact task-splitting or ordering fixes.
