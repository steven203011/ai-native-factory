# PR & Branch Workflow

## Branching & Commits

- Never commit or push directly to `main`.
- Branch naming convention:
  - `feat/<short-kebab-name>`
  - `fix/<short-kebab-name>`
  - `docs/<short-kebab-name>`
  - `chore/<short-kebab-name>`
- Use [Conventional Commits](https://www.conventionalcommits.org/): `feat:`, `fix:`, `docs:`, `test:`, `refactor:`, `chore:`.

## PR Size Guidelines

Small, focused PRs produce dramatically higher review quality and lower revert risk:

- **Ideal:** ≤ 300 changed lines (excluding lockfiles and generated snapshots).
- **Warning threshold:** > 500 changed lines — justify why the PR cannot be split, or break it into stacked/sequential PRs.
- Keep refactoring separate from behavioral changes whenever practical.

## Review & Deliberation Protocol

1. Run `/code-review` (locally before push, or against an open PR).
2. Relevant specialist agents review the diff in parallel using their domain rubrics and memory files.
3. Findings pass through `/deliberate`, which outputs one of three verdicts per finding:
   - **`KEEP`** — Real bug, security flaw, boundary violation, or missing test; must be addressed.
   - **`WITHDRAW`** — False positive, nitpick, or out-of-scope; dismissed without noise.
   - **`ESCALATE`** — Genuine trade-off or ambiguous product intent; requires a human decision.
4. Only `KEEP` findings trigger automated fixes; `ESCALATE` items pause for human input.

## Human-in-the-Loop (HITL) Merge Rules

- Agents **never** approve or merge PRs.
- PRs touching governance (`AGENTS.md`, `docs/**`), CI workflows (`.github/workflows/**`), or Playwright visual baselines (`e2e/__snapshots__/**`) trigger the HITL checklist workflow and require explicit human verification before merge.
- After merge, run `/pr-learn <PR#>` to turn validated review insights into durable docs or agent memory updates (with human approval).
