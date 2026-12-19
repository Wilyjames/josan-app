#!/bin/bash
# usage: s16.sh worktree TZ liste log
cd "$1" || exit 1
export NODE_OPTIONS=--max-old-space-size=4096
while read t; do
  if [ "${t#tests/}" = "$t" ] && grep -q "node:test" "$t" 2>/dev/null; then
    r=$(TZ=$2 timeout 600 node --test "$t" 2>&1 | grep -E "^# (pass|fail|skipped)" | tr '\n' ' ')
  else
    r=$(TZ=$2 timeout 900 npx vitest run "$t" --maxWorkers=1 2>&1 | grep -E "^ +(Test Files|Tests) |×" | tr '\n' ' ' | tr -s ' ' | cut -c1-300)
  fi
  echo "$2 $t :: $r" >> "$4"
done < "$3"
echo "FIN $2" >> "$4"
