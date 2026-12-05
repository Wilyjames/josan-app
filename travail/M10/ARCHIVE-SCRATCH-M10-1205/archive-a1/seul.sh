#!/bin/bash
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
for tz in UTC Europe/Berlin; do
 s=$(date +%s); r=$(/home/user/rapports/banc.sh --seul env TZ=$tz NETZ_PERF_MESSUNG=/dev/shm/a1/messung-$tz.txt timeout 1800 npx vitest run src/modules/tagesbericht/__tests__/netz-eskalation-deckel-1204-pglite.test.js --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
 echo "== $tz(seul) deckel $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
 echo "$r" | grep -E '×|AssertionError|eskalation-deckel\]' | cut -c1-400 | head -8 >> $L
done
echo "#### FIN seul $(date -u +%H:%M:%S)" >> $L
