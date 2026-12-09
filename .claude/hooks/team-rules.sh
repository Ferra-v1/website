#!/usr/bin/env bash
# Claude Code SessionStart hook, committed in every Ferra-v1 repo so it runs on
# anyone's laptop: Praj's, Divy's, or a fresh clone. It prints the Ferra team
# rules (Ferra-v1/docs AGENTS.md) and where Ferra stands today
# (Ferra-v1/docs state/NOW.md) so the session starts with both.
# Order for each file: GitHub through gh, then a docs clone next to this repo.
dir="${CLAUDE_PROJECT_DIR:-$(pwd)}"
docs=""
for d in "$dir" "$dir/../docs"; do
  [ -f "$d/AGENTS.md" ] && git -C "$d" remote get-url origin 2>/dev/null | grep -q 'Ferra-v1/docs' && docs="$d" && break
done
[ -n "$docs" ] && git -C "$docs" fetch -q origin main 2>/dev/null

get() {
  out=""
  if command -v gh >/dev/null 2>&1; then
    out=$(gh api "repos/Ferra-v1/docs/contents/$1?ref=main" -H "Accept: application/vnd.github.raw" 2>/dev/null) || out=""
  fi
  if [ -z "$out" ] && [ -n "$docs" ]; then
    out=$(git -C "$docs" show "origin/main:$1" 2>/dev/null || cat "$docs/$1" 2>/dev/null)
  fi
  printf '%s' "$out"
}

rules=$(get AGENTS.md)
now=$(get state/NOW.md)
if [ -n "$rules" ]; then
  printf 'Ferra team rules (Ferra-v1/docs AGENTS.md), loaded at session start. Follow them, plus this repo'"'"'s AGENTS.md, for anything you save or push.\n\n%s\n' "$rules"
else
  echo "Before saving or pushing anything in this Ferra repo, read the team rules at https://github.com/Ferra-v1/docs/blob/main/AGENTS.md (where every kind of file goes, which branch, the formats tools.ferra.company reads) and this repo's AGENTS.md."
fi
if [ -n "$now" ]; then
  printf '\n\nWhere Ferra stands today (Ferra-v1/docs state/NOW.md). Treat it as current unless the user or newer evidence says otherwise. When this session changes what Ferra is doing, add one line with state/save.sh log (see AGENTS.md, "Shared state").\n\n%s\n' "$now"
else
  echo "Where Ferra stands today: read https://github.com/Ferra-v1/docs/blob/main/state/NOW.md before planning Ferra work."
fi
exit 0
