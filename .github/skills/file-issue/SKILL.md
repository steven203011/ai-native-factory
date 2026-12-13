---
name: file-issue
description: >
  Create a clean, deduplicated GitHub Issue with structured problem context, acceptance criteria,
  target files, and appropriate labels (such as auto-fix, bug, enhancement, or harness).
---

# File Issue

Standardize GitHub Issue creation so both humans and autonomous agents can execute tasks cleanly.

## Inputs

- Issue goal, context, acceptance criteria, optional labels, and related spec/PR links.

## Workflow

1. **Deduplicate first**: Search open issues via `gh issue list --state open --limit 50 --json number,title,labels` to verify no equivalent issue already exists.
   - If a duplicate exists, add a concise update comment to the existing issue instead of creating a new one and report `Action: Commented (#<N>)`.
2. **Draft a self-contained issue body** with these sections:
   - `## Context`
   - `## Acceptance Criteria` (checkbox list)
   - `## Likely Files`
   - `## Verification` (exact commands)
3. **Apply accurate labels**: Ensure labels exist (or create missing standard labels: `auto-fix`, `bug`, `enhancement`, `documentation`, `harness`, `needs-human-input`).
4. Create the issue with `gh issue create --title "..." --body "..." --label "..."`.
5. Return the created issue number and URL.
