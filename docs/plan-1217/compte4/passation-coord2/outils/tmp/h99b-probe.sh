#!/bin/bash
# Probe-Zusammenführung ohne Arbeitskopie: merge-tree + commit-tree
cur=$1; shift
export GIT_AUTHOR_NAME=COMPTE2 GIT_AUTHOR_EMAIL=compte2@bus GIT_COMMITTER_NAME=COMPTE2 GIT_COMMITTER_EMAIL=compte2@bus
for s in "$@"; do
  if git merge-base --is-ancestor $s $cur; then echo "$s schon drin"; continue; fi
  out=$(git merge-tree --write-tree --name-only --messages $cur $s 2>&1); rc=$?
  tree=$(echo "$out" | head -1)
  if [ $rc -eq 0 ]; then new=$(git commit-tree $tree -p $cur -p $s -m "Probe: $s"); echo "ok   $s $(git log -1 --format=%s $s | cut -c1-70)"; cur=$new
  else echo "KONFLIKT $s :"; echo "$out" | grep -E "^CONFLICT" | cut -c1-170; fi
done
echo "ENDE $cur"
