#!/usr/bin/env bash
# Fails if the essay and its condensed twin name different rules, so the two
# can't drift apart. Rules in the essay are the bold names that start a
# paragraph in the Baseline, Public and Live systems sections, and the bold
# names in any "For an agent:" list. Rules in the text file are lines that
# start with "* ", named up to the first full stop.
set -euo pipefail
cd "$(dirname "$0")/.."
essay=content/writing/agent-ready-projects.md
twin=static/agent-rules.txt

normalize() { tr -d '`' | sed -E 's/[.,:]+$//; s/[[:space:]]+/ /g' | tr '[:upper:]' '[:lower:]' | sort; }

essay_rules=$(awk '
  /^## / { sec = $0; list = 0; next }
  /^For an agent:/ { list = 1; next }
  list && /^$/ { next }
  list && !/^- / { list = 0 }
  (sec ~ /^## (Baseline|Public|Live systems)/ || list) && match($0, /^(- )?\*\*[^*]+\*\*/) {
    name = substr($0, RSTART, RLENGTH); gsub(/^(- )?\*\*|\*\*$/, "", name); print name
  }' "$essay" | normalize)

twin_rules=$(awk '
  function flush() {
    if (r == "") return
    i = index(r, ". "); if (i) n = substr(r, 1, i - 1); else { n = r; sub(/\.$/, "", n) }
    print n; r = ""
  }
  /^\* / { flush(); r = substr($0, 3); next }
  /^  / && r != "" { r = r " " substr($0, 3); next }
  { flush() }
  END { flush() }' "$twin" | normalize)

if [ -z "$essay_rules" ] || [ -z "$twin_rules" ]; then
  echo "found no rules in $essay or $twin: has the format changed?" >&2; exit 1
fi
if ! diff <(echo "$essay_rules") <(echo "$twin_rules") >/dev/null; then
  echo "The essay and $twin name different rules (< only in the essay, > only in the text file):" >&2
  diff <(echo "$essay_rules") <(echo "$twin_rules") | grep '^[<>]' >&2
  exit 1
fi
echo "$(echo "$essay_rules" | wc -l) rules, the same in both versions"
