#!/bin/bash
# Pour chaque mutant : banc du lot h2bis (fichier par fichier, arrêt au 1er rouge), sonde vitest, sonde navigateur.
SP=/tmp/claude-0/-home-user-josan-app/df998c95-61a6-5afd-90b0-775a63bcb0c2/scratchpad
cd $SP/wt
FILES="src/__tests__/h2bis/h2bis-tour7.test.js src/__tests__/h2bis/h2bis-tour6.test.js $(ls src/__tests__/h2bis/*.test.js | grep -v -E 'tour7|tour6|zz-sonde-t7')"
for M in "$@"; do
  python3 $SP/sonde-t7/mutants.py $M >/dev/null || { echo "$M : ÉCHEC D'APPLICATION"; continue; }
  lot="survit"
  for f in $FILES; do
    if ! TZ=Europe/Berlin timeout 300 npx vitest run "$f" >/dev/shm/m.log 2>&1; then lot="tué ($(basename $f): $(grep -cE '^\s+×' /dev/shm/m.log))"; break; fi
  done
  TZ=Europe/Berlin timeout 300 npx vitest run src/__tests__/h2bis/zz-sonde-t7.test.js >/dev/shm/s.log 2>&1 && sv="survit" || sv="tué ($(grep -cE '^\s+×' /dev/shm/s.log))"
  pkill -f "vite --config zz-vite" ; sleep 1
  (npx vite --config zz-vite.config.mjs --force > /dev/shm/vite-m.log 2>&1 &)
  for i in $(seq 1 40); do curl -s -o /dev/null http://127.0.0.1:5199/zz-harness.html && break; sleep 1; done
  nav=$(timeout 400 node $SP/sonde-t7/pw.mjs 2>&1 | python3 -c "import json,sys
try:
  d=json.load(sys.stdin); print('survit' if d['BILAN'].startswith('VERT') else 'tué ('+d['BILAN'][8:90]+')')
except Exception as e: print('tué (sonde plantée)')")
  pkill -f "vite --config zz-vite"
  git checkout -q HEAD -- src && git diff --quiet HEAD -- src && rest="remis" || rest="NON REMIS"
  echo "$M | lot: $lot | sonde vitest: $sv | sonde navigateur: $nav | $rest"
done
