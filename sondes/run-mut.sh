#!/bin/bash
# usage: run-mut.sh NAME FILE FROM TO TESTS...
S=/tmp/claude-0/-home-user-josan-app/778f514c-3fba-5dca-a6d5-6dbc01efbdfe/scratchpad
name=$1; f=$2; from=$3; to=$4; shift 4
cd $S/wt && git checkout -q -- . && node $S/mut.mjs "$f" "$from" "$to" || exit 9
out=$(timeout 400 npx vitest run "$@" 2>&1); rc=$?
fails=$(echo "$out" | grep -E "Tests " | head -1)
echo "$name rc=$rc $fails" | tee -a $S/mutants.log
echo "$out" | grep -E "^ FAIL|AssertionError" | head -4 | cut -c1-220
git checkout -q -- .
