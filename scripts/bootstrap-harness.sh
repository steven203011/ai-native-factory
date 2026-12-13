#!/usr/bin/env bash
set -euo pipefail

if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <target-repo-path> [--force]"
  exit 1
fi

TARGET_PATH="$1"
FORCE="${2:-}"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

if [[ ! -d "$TARGET_PATH" ]]; then
  echo "Error: target directory does not exist: $TARGET_PATH" >&2
  exit 1
fi

ITEMS=(
  "AGENTS.md"
  ".github/agents"
  ".github/agent-memory"
  ".github/skills"
  ".github/pull_request_template.md"
  ".github/ISSUE_TEMPLATE"
  "docs"
  "evals/cases.json"
  "scripts/validate-harness.mjs"
  "scripts/eval-harness.mjs"
)

copy_one() {
  local src="$1"
  local dst="$2"
  if [[ -d "$src" ]]; then
    mkdir -p "$dst"
    for child in "$src"/*; do
      [[ -e "$child" ]] || continue
      copy_one "$child" "$dst/$(basename "$child")"
    done
    return
  fi
  mkdir -p "$(dirname "$dst")"
  if [[ -f "$dst" && "$FORCE" != "--force" ]]; then
    echo "  SKIP (exists): $dst"
    return
  fi
  cp "$src" "$dst"
  echo "  COPY: $dst"
}

echo "Bootstrapping AI-Native Factory harness into $TARGET_PATH ..."
for rel in "${ITEMS[@]}"; do
  [[ -e "$SOURCE_ROOT/$rel" ]] && copy_one "$SOURCE_ROOT/$rel" "$TARGET_PATH/$rel"
done
echo "Done! Next: open $TARGET_PATH in GitHub Copilot CLI and run /start-feature."
