#!/bin/bash
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
(
 flock 9
 for tz in UTC Europe/Berlin; do for f in src/modules/tagesbericht/__tests__/classeur-ops.test.js src/lib/zwilling/__tests__/zwilling-was-waere-komplett-1204-tempo.test.js src/__tests__/audit-schirm-rendu.test.js; do
  s=$(date +%s); r=$(TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
  echo "== $tz(fin) $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
  echo "$r" | grep -E '×|AssertionError|Error:' | cut -c1-300 | head -8 >> $L
 done; done
 echo "== MANIFESTE" >> $L; timeout 1800 node scripts/db-manifest.mjs vergleich 2>&1 | tail -8 | cut -c1-300 >> $L
 echo "#### FIN fin $(date -u +%H:%M:%S)" >> $L
) 9>>/tmp/m10-banc.lock
