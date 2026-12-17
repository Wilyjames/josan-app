#!/bin/bash
# usage: run-tests.sh <TZ> <listfile> <out>
cd ${WT:?chemin du worktree}
: > "$3"
while read -r f; do
  [ -f "$f" ] || { echo "ABSENT $f" >> "$3"; continue; }
  r=$(TZ=$1 timeout 1200 npx vitest run "$f" --maxWorkers=1 2>&1 | grep -E '^\s+Tests\s' | tail -1)
  echo "$f :: $r" >> "$3"
done < "$2"
echo FINI >> "$3"
