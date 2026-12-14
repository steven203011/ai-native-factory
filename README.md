# AI-Native Factory — Reusable Agentic Engineering Template

> **Core philosophy: Build the system that builds the app.**  
> Humans own **product intent, prioritization, key approval gates, and final PR merges**. Specialized AI agents handle **specs, task planning, implementation, testing, multi-perspective code review, CI recovery, and continuous learning**.

---

## What's Inside

This GitHub Template Repository gives you a production-inspired, out-of-the-box AI-native software delivery harness built around 5 components:

1. **Governance & Single Source of Truth (`AGENTS.md` + `docs/`)**
   - A concise repository map, layered architecture guidelines, strict TypeScript/UX rules, and non-negotiable guardrails (no direct pushes to `main`, no autonomous PR approval or merging).
2. **8 Specialist Review Agents (`.github/agents/` + `.github/agent-memory/`)**
   - Domain-focused agents with dedicated persistent cross-session memory files:
     - `product-spec-critic` — evaluates problem clarity, measurable acceptance criteria, edge cases, and non-goals
     - `architecture-advocate` — enforces layer boundaries, modularity, hook hygiene, and strict TypeScript
     - `security-advocate` — audits XSS, injection risks, secret exposure, and CI workflow permissions
     - `performance-advocate` — watches bundle budgets, rendering overhead, and algorithmic complexity
     - `unit-testing-advocate` — verifies meaningful behavior tests, edge cases, and deterministic coverage
     - `ux-a11y-guardian` — enforces semantic HTML, keyboard/ARIA accessibility, and Light/Dark design tokens
     - `docs-update` — prevents documentation drift and broken internal links
     - `debugger` — executes structured reproduce → isolate → root-cause → regression-test loops
3. **15 End-to-End Copilot CLI Skills (`.github/skills/`)**
   - **Stage 1 · Intent → Plan:** `/start-feature`, `/grade-spec`, `/grade-plan`, `/create-poc`, `/file-issue`
   - **Stage 2 · Build → PR:** `/implement-task`, `/implement-change`, `/auto-fix-issue`, `/push`
   - **Stage 3 · Review → Green CI:** `/code-review`, `/deliberate` (structured `KEEP` / `WITHDRAW` / `ESCALATE` adjudication), `/pr-babysit`, `/fix-ci`
   - **Stage 4 · Learn → Sweep:** `/pr-learn` (post-merge learning with explicit human approval gate), `/sweep-bugs`
4. **Merge-Blocking CI Gates, Visual Regression & Harness Evals (`.github/workflows/` + `scripts/`)**
   - Prettier formatting, ESLint, strict TypeScript (`tsc --noEmit`), harness schema & broken-link validator, Vitest unit tests with **≥ 80% coverage**, gzipped bundle-size budget, Playwright functional E2E + **Light/Dark visual snapshot regression**, **Human-in-the-Loop (HITL)** checklists on sensitive changes, and automated harness regression evals (`npm run eval:harness`).
5. **Runnable Demo App (`AI-Native Factory Board`)**
   - A clean React 19 + TypeScript + Vite interactive feature/work-item board with Light/Dark theme switching so you can exercise every local and CI gate from day one.

---

## 3-Minute Quickstart

👉 New to coding or driving this as a Product Manager? Start with **[docs/PM-QUICKSTART.md](docs/PM-QUICKSTART.md)**.

### Option 1: Start a Brand-New Project

1. Click **Use this template** in the top-right corner of GitHub, create your repository, and clone it locally.
2. Install dependencies and launch the demo app:
   ```bash
   npm install
   npm run dev
   ```
3. Open **GitHub Copilot CLI** (or your preferred agent CLI) in the repo and run:
   ```text
   /start-feature Add priority filtering and CSV export to the Factory Board
   ```
4. Follow the 4-stage loop:
   - Approve the graded Spec and Execution Plan → agents file GitHub Issues.
   - Run `/implement-task` or `/auto-fix-issue <issue-number>` → agents implement, write tests, validate locally, and open a Draft PR.
   - Run `/code-review <pr-number>` and `/pr-babysit <pr-number>` → specialist panel reviews, filters noise via `/deliberate`, and drives CI green.
   - Verify the change yourself and click **Merge** → run `/pr-learn <pr-number>` to feed validated lessons back into docs and agent memory.

### Option 2: Use With Existing Repositories (Zero-Touch User Scope — Recommended)

For shared or established repositories that already have their own `AGENTS.md` and conventions, install the harness into your **local agent user directories** instead of copying files into the repo. Your target repo's `git status` stays completely clean, there are zero `AGENTS.md` conflicts, and the skills/agents work across all your repos automatically alongside each repo's own instructions.

**Windows (PowerShell):**

```powershell
# Default: installs skills, agents, and memories into ~/.copilot/
.\scripts\bootstrap-harness.ps1

# Preview first without writing files:
.\scripts\bootstrap-harness.ps1 -Scope User -Agent all -DryRun

# Install for multiple agent CLIs (~/.copilot, ~/.claude, ~/.agents):
.\scripts\bootstrap-harness.ps1 -Scope User -Agent all
```

**macOS / Linux (Bash):**

```bash
./scripts/bootstrap-harness.sh --user                     # ~/.copilot/ (default)
./scripts/bootstrap-harness.sh --user --agent all         # ~/.copilot/, ~/.claude/, ~/.agents/
./scripts/bootstrap-harness.sh --user --agent all --dry-run
```

| `-Agent` / `--agent` | Installed User Folders                                                 |
| -------------------- | ---------------------------------------------------------------------- |
| `copilot` (default)  | `~/.copilot/skills/`, `~/.copilot/agents/`, `~/.copilot/agent-memory/` |
| `claude`             | `~/.claude/skills/`, `~/.claude/agents/`                               |
| `agents`             | `~/.agents/skills/`                                                    |
| `all`                | All three locations above                                              |

### Option 3: Bootstrap Full Harness Into a Standalone Repository

If you want to commit the full governance harness (`AGENTS.md`, `docs/`, `evals/`, validators, skills, and agents) directly into a repository you own:

**Windows (PowerShell):**

```powershell
.\scripts\bootstrap-harness.ps1 -TargetPath "C:\path\to\your-standalone-repo"
```

**macOS / Linux (Bash):**

```bash
./scripts/bootstrap-harness.sh /path/to/your-standalone-repo
```

Both modes skip existing files by default (pass `-Force` / `--force` to overwrite).

---

## Local Quality Gates

```bash
npm run validate      # Format, ESLint, TypeScript, harness & link checks, >=80% coverage, build, bundle budget
npm run test:e2e      # Playwright browser E2E + Light/Dark visual snapshot regression
npm run eval:harness  # Regression-test harness safety, HITL, and memory invariants
```

---

## Documentation Index

- [PM & Product Engineer Quickstart](docs/PM-QUICKSTART.md)
- [Harness Design & 4-Stage Lifecycle](docs/harness-design.md)
- [Application Architecture & Layer Rules](docs/architecture.md)
- [Golden Coding & TypeScript Principles](docs/golden-principles.md)
- [Branching, PR Size & Review Workflow](docs/pr-workflow.md)
- [Unit, E2E & Visual Regression Testing](docs/testing.md)
