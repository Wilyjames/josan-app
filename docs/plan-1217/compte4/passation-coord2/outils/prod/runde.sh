#!/bin/bash
# runde.sh : alle 10 Minuten eine Zeile : was hat das andere Konto auf den Bus gelegt (nur lesen : ls-remote + fetch in einen eigenen Verweis)
S=/tmp/claude-0/s/431028195639/scratchpad; B=$S/bus; R=refs/coord2/runde
P=docs/plan-1217/planspiel-direkt-1223/prets
[ -n "$(git -C $B rev-parse -q --verify $R)" ] || git -C $B update-ref $R HEAD
while true; do
  sleep "${1:-600}"
  alt=$(git -C $B rev-parse $R)
  timeout 120 git -C $B fetch -q origin "+refs/heads/reprise/plan-1217:$R" 2>/dev/null || { echo "RUNDE $(date +%H:%M) : Bus nicht erreicht"; continue; }
  neu=$(git -C $B rev-parse $R)
  n=$(git -C $B rev-list --count $alt..$neu)
  c4=$(git -C $B diff --name-only $alt..$neu -- $P/COORD4.md docs/plan-1217/compte4 | sed 's#.*/##' | sort -u | tr '\n' ' ')
  f=$(git -C $B diff --name-only $alt..$neu -- $P | sed 's#.*/##' | grep -v COORD | sort -u | tr '\n' ' ' | cut -c1-260)
  echo "RUNDE $(date +%H:%M) : $n neue Commits ; COORD4: ${c4:-nichts} ; Fichen: ${f:-keine}"
done
