# Architecture

## Layer Separation

Code under `src/` follows strict unidirectional dependencies:

```text
src/App.tsx
  -> src/features/*     (feature state, forms, page-level orchestration)
    -> src/components/* (pure, stateless or presentation-only UI components)
    -> src/lib/*        (pure domain logic & transformations — zero React imports)
      -> src/types/*    (shared TypeScript domain types)
```

### Layer Rules

1. **`src/types/`** defines shared domain types only. No runtime side effects or React imports.
2. **`src/lib/`** contains pure, deterministic TypeScript functions. All business rules and calculations live here so they are trivially unit-testable.
3. **`src/components/`** contains reusable presentational components. Components receive data and callbacks via props; they must never reach into feature-level storage or fetch APIs directly.
4. **`src/features/`** composes components and pure utilities to deliver user-facing flows.
5. **`src/styles/tokens.css`** is the single source of truth for colors, radii, shadows, and typography across Light (`[data-theme='light']`) and Dark (`[data-theme='dark']`) themes.

## File & Component Size Guidelines

- Keep files focused on a single responsibility.
- Files exceeding **300 lines** warrant inspection; files exceeding **400 lines** should be decomposed along natural domain seams unless clearly justified.
- Prefer small, composable components over monolithic page files.

## Adding New Features

1. Start with a graded spec in `docs/specs/<feature>.spec.md`.
2. Add pure domain types (`src/types/`) and pure logic (`src/lib/`) with unit tests first.
3. Add presentational components (`src/components/`) styled exclusively via CSS tokens.
4. Wire into `src/features/` and verify both unit tests (`npm run test:coverage`) and E2E/visual snapshots (`npm run test:e2e`).
