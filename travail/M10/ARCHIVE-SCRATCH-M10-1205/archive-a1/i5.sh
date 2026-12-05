#!/bin/bash
cd /dev/shm/a1/wt5
L=/dev/shm/a1/i5.log
T=src/modules/tagesbericht/__tests__
for tz in UTC Europe/Berlin; do
 r=$(TZ=$tz timeout 3000 npx vitest run $(cat /dev/shm/a1/l5.txt) --maxWorkers=1 2>&1); echo "== $tz léger :: $(echo "$r" | grep -E '^ +(Test Files|Tests) ' | tr -s ' ' | tr '\n' ' ')" >> $L; echo "$r" | grep -E '×|FAIL' | cut -c1-250 | head -10 >> $L
done
for tz in UTC Europe/Berlin; do for f in $T/netz-t11-1204-pglite.test.js src/__tests__/m2-t12/t12-etat-cible-pglite.test.js $T/vertretung-pglite.test.js $T/zwilling-qv2-entlastung-1203-pglite.test.js $T/netz-cockpit-1202-browser.test.js $T/zwilling-qv2-entlastung-1203-browser.test.js $T/zwilling-eskalation-1204-browser.test.js; do
 s=$(date +%s); r=$(/home/user/rapports/banc.sh env TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1)
 echo "== $tz $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L; echo "$r" | grep -E '×|Error:' | cut -c1-250 | head -6 >> $L
done; done
/home/user/rapports/banc.sh timeout 1800 npx vite build --outDir /dev/shm/a1/dist5 --emptyOutDir > /dev/shm/a1/build5.log 2>&1; echo "== build5 exit $? assets $(ls /dev/shm/a1/dist5/assets | wc -l)" >> $L
echo "== MANIFESTE5 $(/home/user/rapports/banc.sh timeout 1800 node scripts/db-manifest.mjs vergleich 2>&1 | tail -3 | tr '\n' ' ' | cut -c1-300)" >> $L
echo "#### FIN i5 $(date -u +%H:%M:%S)" >> $L
