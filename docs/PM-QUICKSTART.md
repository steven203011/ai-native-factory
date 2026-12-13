# PM & Product Engineer Quickstart

This guide is written for **Product Managers and project owners who prefer not to hand-write code**. Your role is **Product Director + Final Release Approver** — define clear intent, review high-leverage checkpoints, and let specialist AI agents execute the repeatable engineering work.

---

## 1. The Only 5 Commands You Need Day to Day

Open **GitHub Copilot CLI** inside your repository directory and invoke these slash skills:

| What you want to do                        | Command                      | What agents do                                                                                        | What you do                                                                     |
| ------------------------------------------ | ---------------------------- | ----------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Start a new feature idea**               | `/start-feature <your idea>` | Clarify scope → draft & grade Spec (≥ 85/100) → create Execution Plan → file GitHub Issues            | Read the Spec and task breakdown; push back on scope or approve                 |
| **Test an interactive prototype first**    | `/create-poc <your idea>`    | Build a fast, runnable prototype on an isolated `poc/*` branch                                        | Open the browser, click through the UX, and decide whether to build it properly |
| **Turn an Issue into a Draft PR**          | `/auto-fix-issue <issue#>`   | Run safety check → write code & tests → pass local gates → open a Draft PR                            | Review the proposed change scope and verify the running app in your browser     |
| **Review a PR and drive CI green**         | `/pr-babysit <pr#>`          | Dispatch specialist reviewers → filter noise via `/deliberate` → auto-fix valid comments & failing CI | Decide any `ESCALATE` trade-offs, confirm visual diffs, and **click Merge**     |
| **Make the system smarter after shipping** | `/pr-learn <pr#>`            | Mine PR feedback & fixes → propose concise updates to `docs/` and agent `MEMORY.md`                   | Review the exact proposed text and approve what becomes a durable team rule     |

---

## 2. Why Agents Never Click Merge

This boundary is enforced in `AGENTS.md` and checked by `npm run eval:harness`:

- **Agents own repeatable execution:** drafting specs, coding, unit/E2E tests, formatting, fixing CI failures, triaging routine review threads, and regenerating visual screenshots.
- **Humans retain authority at 4 high-leverage gates:**
  1. **Spec & Plan Gate** — catch wrong direction when changes are cheapest.
  2. **Visual Baseline Gate** — visually confirm screenshot diffs in the PR before approving UI changes.
  3. **Merge Gate** — humans always perform final PR approval and merge to `main`.
  4. **Learning Gate** — humans approve exact insertions into `docs/` and `.github/agent-memory/` so untrusted review text never poisons repo governance.

---

## 3. Running Overnight Auto-Fix Sweeps

You can turn labeled backlog bugs (`auto-fix`) into morning-ready Draft PRs in two ways:

### Option A: Local Scheduled Agent Runner (Zero Extra Cloud Infrastructure)

Schedule a nightly job (for example, via a local agent orchestrator or cron) in your repo directory to run:

```text
/sweep-bugs --limit 3
```

Eligible `auto-fix` issues are grounded in the codebase, implemented on isolated branches, validated against `npm run validate`, and opened as Draft PRs waiting for your morning review. Ambiguous bugs are automatically tagged `needs-human-input` with clarifying questions.

### Option B: GitHub Actions Backlog Dispatcher

Open **Actions → Auto-Fix Backlog Dispatcher → Run workflow** on GitHub:

- By default, `dry_run: true` previews eligible `auto-fix` issues without posting comments.
- Uncheck `dry_run` (or adjust the schedule in `.github/workflows/auto-fix-dispatch.yml`) to queue ready issues automatically.

---

## 4. Turning This Template Into Your Real Product

Once you create a repo via **Use this template**, ask Copilot CLI to:

1. Update `README.md` and `docs/architecture.md` with your product's domain and goals.
2. Replace the starter `Factory Board` code under `src/` with your first real feature via `/start-feature`.
3. Keep the entire harness intact (`.github/agents/`, `.github/skills/`, `.github/workflows/`, `scripts/`, `evals/`, and `AGENTS.md`) so every feature ships through the same automated quality bar.
