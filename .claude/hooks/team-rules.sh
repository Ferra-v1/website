#!/usr/bin/env bash
# Claude Code SessionStart hook, committed in every Ferra-v1 repo so it runs on
# anyone's laptop: Praj's, Divy's, or a fresh clone. It prints the Ferra team
# rules (Ferra-v1/docs AGENTS.md) so the session starts with them. This repo's
# own AGENTS.md already loads on its own through CLAUDE.md.
# Order: GitHub through gh, then a docs clone next to this repo, then a pointer.
dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"
rules=""
if command -v gh >/dev/null 2>&1; then
  rules=$(gh api "repos/Ferra-v1/docs/contents/AGENTS.md?ref=main" -H "Accept: application/vnd.github.raw" 2>/dev/null)
fi
if [ -z "$rules" ] && [ -f "$dir/../docs/AGENTS.md" ]; then
  git -C "$dir/../docs" fetch -q origin main 2>/dev/null
  rules=$(git -C "$dir/../docs" show origin/main:AGENTS.md 2>/dev/null || cat "$dir/../docs/AGENTS.md")
fi
if [ -n "$rules" ]; then
  printf 'Ferra team rules (Ferra-v1/docs AGENTS.md), loaded at session start. Follow them, plus this repo'"'"'s AGENTS.md, for anything you save or push.\n\n%s\n' "$rules"
else
  echo "Before saving or pushing anything in this Ferra repo, read the team rules at https://github.com/Ferra-v1/docs/blob/main/AGENTS.md (where every kind of file goes, which branch, the formats tools.ferra.company reads) and this repo's AGENTS.md."
fi
exit 0
