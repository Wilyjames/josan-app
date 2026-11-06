#!/bin/bash
# usage: mut.sh NAME FILE PYREPL tests...
cd /tmp/claude-0/-home-user-josan-app/1c5f12a4-4451-59cf-a6c7-6137ae9a0ca6/scratchpad/rel-mae4
name=$1; file=$2; py=$3; shift 3
python3 -c "$py" "$file" || { echo "$name: PATCH FAILED"; exit 1; }
git diff --stat -- "$file" | tail -1
TZ=Europe/Berlin npx vitest run "$@" > ../probes/$name.log 2>&1; c=$?
git checkout -q a1d5f4678 -- "$file"
echo "$name code=$c $(grep -E 'Tests  ' ../probes/$name.log)"
grep -E "^\s+×" ../probes/$name.log | sed 's/^ *//' | cut -c1-200 | head -5
