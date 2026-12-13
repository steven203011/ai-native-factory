---
name: create-poc
description: >
  Build a fast, runnable, isolated proof-of-concept prototype on a scratch branch so a PM or
  stakeholder can click through and validate UX/feasibility before committing to full production build.
---

# Create POC

Rapidly prove an idea in working code without polluting `main`.

## Inputs

- `$ARGUMENTS`: Feature idea or path to a draft spec.

## Workflow

1. Create an isolated branch: `git checkout -b poc/<short-name>`.
2. Implement the smallest interactive slice that demonstrates the real user experience in the browser.
3. Run `npm run typecheck && npm run build` to guarantee the prototype runs cleanly.
4. Start the local dev server or provide exact run instructions (`npm run dev`) plus key user flows to click through.
5. Summarize:
   - What works in the POC
   - Shortcuts intentionally taken (mock data, skipped edge cases, unpolished tests)
   - Recommended next step: promote to `/start-feature` or discard the `poc/*` branch.

## Guardrails

- Never merge a `poc/*` branch directly into `main` without going through full tests, `/code-review`, and CI gates.
