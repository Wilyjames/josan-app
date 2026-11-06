#!/bin/bash
# usage: run-mut.sh <worktree> — joue chaque mutant JS sur les bancs JS du lot puis sur la sonde T7
S=$(cd "$(dirname "$0")" && pwd); W=$1; cd $W
LOT=$(ls src/__tests__/ma-erreichbarkeit/*.test.js* | grep -v pglite | grep -v zz-probe)
for m in MU1 MU3 N1 N2 N3 N4 N5 N6 N7 N8 N9 N10 N11 N12; do
  python3 "$S"/mut7.py . $m >/dev/null
  a=$(timeout 900 npx vitest run $LOT 2>&1 | grep -E "^\s+Tests " | head -1)
  b=$(WELTEN=600 timeout 900 npx vitest run src/__tests__/ma-erreichbarkeit/zz-probe-t7.test.jsx 2>&1 | grep -E "^\s+Tests " | head -1)
  echo "$m | lot: $a | sonde: $b"
  git checkout -q -- src/modules src/lib supabase
done
