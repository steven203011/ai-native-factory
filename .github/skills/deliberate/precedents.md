# Deliberation Precedents

Human-approved rulings that override or refine default specialist findings.  
**Rule:** Agents must NEVER modify this file autonomously. Propose additions via `/pr-learn` and wait for explicit human approval.

## Approved Precedents

1. **Demo local state is intentional**: Do not flag client-side React state without a backend API in the starter `FactoryBoard` demo unless the active feature spec explicitly requests persistence.
2. **Scoped diffs on bug fixes**: Do not flag pre-existing complexity or unrelated refactors outside lines modified by a bug-fix PR.
3. **Visual snapshot diffs always escalate to human**: Agents may regenerate baselines when UI changes are intentional, but never treat a snapshot diff as auto-approved.
