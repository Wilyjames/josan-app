#!/bin/bash
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
( flock 9
 for tz in UTC; do for f in src/lib/zwilling/__tests__/netz-1c-vorschlaege-pglite.test.js; do
  s=$(date +%s); r=$(TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
  echo "== $tz(nach2) $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
  echo "$r" | grep -E '×|AssertionError|Error:|Expected|Received' | cut -c1-300 | head -12 >> $L
 done; done
 echo "#### FIN nach2 $(date -u +%H:%M:%S)" >> $L
) 9>>/tmp/m10-banc.lock
