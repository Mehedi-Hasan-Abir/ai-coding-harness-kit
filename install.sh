#!/bin/sh
# AI Coding Harness Kit installer (no Node.js needed). Adds the four harness files and CLAUDE.md
# to the current directory. Existing files are never overwritten.
# For skills, workflow-merging into an existing AGENTS.md, and doctor/archive:
#   npx ai-coding-harness-kit init
set -eu

BASE="${HARNESS_KIT_BASE:-https://raw.githubusercontent.com/Mehedi-Hasan-Abir/ai-coding-harness-kit/main/templates}"
TODAY="$(date +%Y-%m-%d)"

fetch() {
  if command -v curl >/dev/null 2>&1; then curl -fsSL "$1"
  elif command -v wget >/dev/null 2>&1; then wget -qO- "$1"
  else echo "harness-kit: need curl or wget" >&2; exit 1
  fi
}

TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT

for f in AGENTS.md SESSION.md CHECKLIST.md HANDOFF.md CLAUDE.md; do
  if [ -e "$f" ]; then
    echo "  · skip    $f (exists)"
    continue
  fi
  if ! fetch "$BASE/$f" > "$TMP" || [ ! -s "$TMP" ]; then
    echo "harness-kit: could not download $f from $BASE" >&2
    exit 1
  fi
  sed "s/{{DATE}}/$TODAY/g" "$TMP" > "$f"
  echo "  + create  $f"
done

if [ -e CLAUDE.md ] && ! grep -q '^@AGENTS\.md' CLAUDE.md; then
  printf '\n@AGENTS.md\n' >> CLAUDE.md
  echo "  ~ append  CLAUDE.md (@AGENTS.md)"
fi

if [ -e AGENTS.md ] && ! grep -q 'harness-kit:workflow:start' AGENTS.md; then
  echo "  ! AGENTS.md existed: run 'npx ai-coding-harness-kit init' to append the harness workflow section"
fi

echo
echo "Next: ask your agent \"Use the harness-setup skill to fill in AGENTS.md\" and commit the files."
echo "Docs: https://github.com/Mehedi-Hasan-Abir/ai-coding-harness-kit"
