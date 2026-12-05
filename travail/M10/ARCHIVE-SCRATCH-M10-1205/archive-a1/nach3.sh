#!/bin/bash
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
( flock 9
 for tz in Europe/Berlin; do for f in src/__tests__/m10-t45/t45-bestand-niedrig-server-pglite.test.js; do
  s=$(date +%s); r=$(TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
  echo "== $tz(nach3) $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
  echo "$r" | grep -E '×|AssertionError|Error:|Expected|Received' | cut -c1-300 | head -12 >> $L
 done; done
 echo "#### FIN nach3 $(date -u +%H:%M:%S)" >> $L
) 9>>/tmp/m10-banc.lock
