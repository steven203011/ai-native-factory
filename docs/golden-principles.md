# Golden Principles

Prescriptive coding standards enforced by CI and specialist review agents.

## TypeScript Strictness

- **Never use `any`.** Express real types or use `unknown` with explicit type narrowing.
- **Avoid type assertions (`as Type`) and non-null assertions (`!`).** Prefer control-flow narrowing and type guards.
- **Prefer `type` over `interface`** for application data shapes unless declaration merging is required.
- **Prefer string union types over TypeScript `enum`** (e.g., `type Priority = 'P0' | 'P1' | 'P2'`).
- **Keep `strict: true` and `noUncheckedIndexedAccess: true` enabled** in `tsconfig.json`.

## Clean Modularity

- **Single responsibility.** If describing a function requires the word "and", consider splitting it.
- **Flatten deep conditionals.** Use early returns rather than nesting beyond 2–3 levels.
- **No dead code.** Remove unused exports, functions, variables, and commented-out blocks before pushing.
- **Pure logic outside UI.** Keep calculations, filtering, and validation in `src/lib/` so they are independent of React rendering.

## UI, Styling & Accessibility

- **Use CSS custom properties from `src/styles/tokens.css`** for all colors, borders, radii, and elevation so Light and Dark modes stay consistent.
- **Semantic HTML first.** Use `<button>`, `<main>`, `<header>`, `<section>`, `<form>`, and real labels (`aria-label` or `<label>`) for every interactive control.
- **Visible keyboard focus.** Never remove focus outlines without providing a high-contrast `:focus-visible` replacement.

## Security Hygiene

- Never interpolate untrusted input into `dangerouslySetInnerHTML`, `eval`, or raw SQL/shell strings.
- Never commit API keys, tokens, credentials, or `.env` files.
- Keep dependencies minimal; justify every new third-party package in the PR description.
