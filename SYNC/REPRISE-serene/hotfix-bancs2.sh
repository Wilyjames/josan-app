#!/bin/bash
# usage: bancs.sh <liste> <sortie>   — joue chaque banc seul, note vert/rouge et la durée
W="${BANC_W:-/tmp/claude-0/-home-user-josan-app/b01d57db-6dac-5126-bca0-65666101f4b5/scratchpad/hotfix/ca85/W}"
L="$1"; O="$2"; mkdir -p "$O"; : > "$O/resume.txt"
cd "$W" || exit 1
while read -r f; do
  [ -z "$f" ] && continue
  n=$(echo "$f" | tr '/' '_')
  t0=$(date +%s)
  TZ=Europe/Berlin timeout 600 npx vitest run "$f" --maxWorkers=1 > "$O/$n.log" 2>&1
  rc=$?
  t1=$(date +%s)
  res=$(grep -E "Tests +[0-9]" "$O/$n.log" | tail -1 | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ')
  echo "rc=$rc t=$((t1-t0))s $f :: $res" >> "$O/resume.txt"
done < "$L"
echo FIN >> "$O/resume.txt"
