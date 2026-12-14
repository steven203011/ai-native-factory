#!/usr/bin/env bash
set -euo pipefail

usage() {
  cat <<'EOF'
Usage:
  # Recommended (zero-touch User scope — installs into ~/.copilot, ~/.claude, ~/.agents):
  ./scripts/bootstrap-harness.sh [--user] [--agent copilot|claude|agents|all] [--home <dir>] [--dry-run] [--force]

  # Repo scope (standalone / greenfield repo, backward-compatible):
  ./scripts/bootstrap-harness.sh <target-repo-path> [--dry-run] [--force]
EOF
}

SCOPE=""
TARGET_PATH=""
AGENT="copilot"
HOME_DIR="${HOME}"
DRY_RUN=false
FORCE=false

while [[ $# -gt 0 ]]; do
  case "$1" in
    --user)
      SCOPE="user"
      shift
      ;;
    --repo)
      SCOPE="repo"
      shift
      ;;
    --agent)
      AGENT="${2:-}"
      shift 2
      ;;
    --home)
      HOME_DIR="${2:-}"
      shift 2
      ;;
    --dry-run)
      DRY_RUN=true
      shift
      ;;
    --force)
      FORCE=true
      shift
      ;;
    -h|--help)
      usage
      exit 0
      ;;
    -*)
      echo "Unknown option: $1" >&2
      usage >&2
      exit 1
      ;;
    *)
      if [[ -z "$TARGET_PATH" ]]; then
        TARGET_PATH="$1"
      else
        echo "Unexpected argument: $1" >&2
        usage >&2
        exit 1
      fi
      shift
      ;;
  esac
done

if [[ -z "$SCOPE" ]]; then
  if [[ -n "$TARGET_PATH" ]]; then
    SCOPE="repo"
  else
    SCOPE="user"
  fi
fi

if [[ "$SCOPE" == "repo" && -z "$TARGET_PATH" ]]; then
  echo "Error: repo scope requires <target-repo-path>." >&2
  usage >&2
  exit 1
fi

if [[ "$SCOPE" == "user" && -n "$TARGET_PATH" ]]; then
  echo "Error: do not pass <target-repo-path> with --user." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

COPIED=0
SKIPPED=0

copy_one() {
  local src="$1"
  local dst="$2"
  if [[ -d "$src" ]]; then
    $DRY_RUN || mkdir -p "$dst"
    for child in "$src"/*; do
      [[ -e "$child" ]] || continue
      copy_one "$child" "$dst/$(basename "$child")"
    done
    return
  fi
  $DRY_RUN || mkdir -p "$(dirname "$dst")"
  if [[ -f "$dst" && "$FORCE" != "true" ]]; then
    echo "  SKIP (exists): $dst"
    SKIPPED=$((SKIPPED + 1))
    return
  fi
  if [[ "$DRY_RUN" == "true" ]]; then
    if [[ -f "$dst" ]]; then
      echo "  WOULD OVERWRITE: $dst"
    else
      echo "  WOULD COPY: $dst"
    fi
  else
    cp "$src" "$dst"
    echo "  COPY: $dst"
  fi
  COPIED=$((COPIED + 1))
}

install_agent() {
  local key="$1"
  echo ""
  echo "[$key]"
  case "$key" in
    copilot)
      [[ -e "$SOURCE_ROOT/.github/skills" ]] && copy_one "$SOURCE_ROOT/.github/skills" "$HOME_DIR/.copilot/skills"
      [[ -e "$SOURCE_ROOT/.github/agents" ]] && copy_one "$SOURCE_ROOT/.github/agents" "$HOME_DIR/.copilot/agents"
      [[ -e "$SOURCE_ROOT/.github/agent-memory" ]] && copy_one "$SOURCE_ROOT/.github/agent-memory" "$HOME_DIR/.copilot/agent-memory"
      ;;
    claude)
      [[ -e "$SOURCE_ROOT/.github/skills" ]] && copy_one "$SOURCE_ROOT/.github/skills" "$HOME_DIR/.claude/skills"
      [[ -e "$SOURCE_ROOT/.github/agents" ]] && copy_one "$SOURCE_ROOT/.github/agents" "$HOME_DIR/.claude/agents"
      ;;
    agents)
      [[ -e "$SOURCE_ROOT/.github/skills" ]] && copy_one "$SOURCE_ROOT/.github/skills" "$HOME_DIR/.agents/skills"
      ;;
    *)
      echo "Error: unsupported agent '$key' (expected copilot, claude, agents, or all)." >&2
      exit 1
      ;;
  esac
}

if [[ "$SCOPE" == "user" ]]; then
  if [[ ! -d "$HOME_DIR" ]]; then
    echo "Error: home directory does not exist: $HOME_DIR" >&2
    exit 1
  fi
  echo "Installing AI-Native Factory harness (User scope, zero repo changes) into $HOME_DIR ..."
  if [[ "$AGENT" == "all" ]]; then
    for a in copilot claude agents; do
      install_agent "$a"
    done
  else
    IFS=',' read -r -a AGENTS <<< "$AGENT"
    for a in "${AGENTS[@]}"; do
      install_agent "$a"
    done
  fi
  echo ""
  echo "Done! Copied/planned: $COPIED file(s), Skipped: $SKIPPED existing file(s)."
  echo "Your repositories remain untouched — open any repo in your AI agent CLI and run /start-feature alongside the repo's own AGENTS.md."
  exit 0
fi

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

echo "Bootstrapping AI-Native Factory harness (Repo scope) into $TARGET_PATH ..."
for rel in "${ITEMS[@]}"; do
  [[ -e "$SOURCE_ROOT/$rel" ]] && copy_one "$SOURCE_ROOT/$rel" "$TARGET_PATH/$rel"
done
echo ""
echo "Done! Copied/planned: $COPIED file(s), Skipped: $SKIPPED existing file(s)."
echo "Next: open $TARGET_PATH in GitHub Copilot CLI and run /start-feature."
