# Memory — architecture-advocate

Durable lessons curated via `/pr-learn` (all additions require human approval).

## Initial Baseline

- Pure domain logic belongs in `src/lib/` with zero React imports so it remains directly testable in Vitest.
- Prefer string literal union types over `enum` and avoid `any` across all TypeScript modules.
