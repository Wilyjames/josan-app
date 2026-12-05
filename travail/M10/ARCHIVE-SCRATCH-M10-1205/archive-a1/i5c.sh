#!/bin/bash
cd /dev/shm/a1/wt5
L=/dev/shm/a1/i5c.log
Z=src/lib/zwilling/__tests__; T=src/modules/tagesbericht/__tests__
echo "#### i5c HEAD $(git rev-parse --short=10 HEAD) $(date -u +%H:%M)" >> $L
for tz in UTC Europe/Berlin; do for f in $Z/netz-schritt-ende-1204-pglite.test.js src/__tests__/m2-t12/t12-etat-cible-pglite.test.js $T/vertretung-pglite.test.js $Z/netz-motor-1201-pglite.test.js $Z/netz-motor-2-1201-pglite.test.js $Z/netz-motor-3-1201-pglite.test.js $Z/netz-zwilling-gleichlauf-1201-pglite.test.js $Z/netz-zwilling-verlauf-g2-t0-1204-pglite.test.js $Z/zwilling-eskalation-1204-gleich-pglite.test.js $T/netz-eskalation-deckel-1204-pglite.test.js $Z/netz-t2-starter-1204-pglite.test.js $Z/netz-1c-vorschlaege-pglite.test.js $Z/netz-geld-stufe1-1204-pglite.test.js $Z/zwilling-signal-schwelle-1204-gleich-pglite.test.js $T/netz-t11-1204-pglite.test.js $T/netz-eskalation-1204-pglite.test.js; do
 s=$(date +%s); r=$(/home/user/rapports/banc.sh env TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1)
 echo "== $tz $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L; echo "$r" | grep -E '×|Error:' | cut -c1-250 | head -6 >> $L
done; done
echo "#### FIN i5c $(date -u +%H:%M:%S)" >> $L
