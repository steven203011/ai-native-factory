---
name: code-review
description: >
  Orchestrate a multi-agent specialist review panel on a local branch diff or open GitHub PR,
  then pass findings through /deliberate to produce a high-signal verdict report.
---

# Code Review Panel

Run a structured multi-specialist audit instead of relying on a single generic review pass.

## Inputs

- `$ARGUMENTS`: Optional PR number (e.g., `42`). If omitted, reviews the local diff `git diff main...HEAD`.

## Workflow

### Step 1: Collect Diff & Classify Change Scope

1. If a PR number is provided, run `gh pr view <N> --json title,body,files,headRefName,baseRefName` and `gh pr diff <N>`.
2. Otherwise run `git diff --stat main...HEAD` and `git diff main...HEAD`.
3. Classify the change:
   - **Targeted** (bug fix, small tweak, docs update) — specialists only flag defects introduced by the diff.
   - **New Feature / Architectural** — full domain review across all touched layers.

### Step 2: Select & Dispatch Specialist Panel

Read `.github/agents/roster.json` and select relevant specialists based on touched files:

- `src/**/*.ts(x)` → `architecture-advocate`, `unit-testing-advocate`, `security-advocate`
- `src/styles/**` or UI components → add `ux-a11y-guardian`, `performance-advocate`
- `docs/specs/**` or `docs/execution-plans/**` → `product-spec-critic`, `architecture-advocate`
- `.github/workflows/**` or `package.json` → `security-advocate`, `performance-advocate`, `docs-update`
- `AGENTS.md`, `README.md`, `docs/**` → `docs-update`

Dispatch the selected specialist agents in parallel (each reading its `.github/agent-memory/<name>/MEMORY.md` first).

### Step 3: Deliberate Findings

Pass all raw specialist findings into `/deliberate` to eliminate duplicates, dismiss false positives/nitpicks, and categorize every item into `KEEP`, `WITHDRAW`, or `ESCALATE`.

### Step 4: Output Structured Review Report

Present:

- Change classification & panel roster used
- **`KEEP`** (must fix before merge) with `file:line`, rationale, and concrete patch guidance
- **`ESCALATE`** (needs human product/risk decision)
- **`WITHDRAW`** (brief 1-line summary of filtered noise, for transparency)

## Guardrails

- Never approve or merge the PR.
- Never post speculative findings without verifying the actual referenced lines in the codebase.
