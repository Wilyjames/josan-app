#!/bin/bash
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
(
 flock 9
 for f in src/modules/tagesbericht/__tests__/netz-eskalation-1204-pglite.test.js src/lib/zwilling/__tests__/netz-zwilling-verlauf-g2-t0-1204-pglite.test.js; do
  s=$(date +%s)
  r=$(TZ=UTC timeout 1800 npx vitest run $f --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
  echo "== UTC(g2) $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
  echo "$r" | grep -E '×|AssertionError|Error:|\[eskalation' | cut -c1-300 | head -15 >> $L
 done
 echo "#### FIN g2utc $(date -u +%H:%M:%S)" >> $L
) 9>>/tmp/m10-banc.lock
