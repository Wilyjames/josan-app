#!/bin/bash
# M10-A1 : bancs lourds de l'intégration 4, sous le verrou, un fichier à la fois, UTC puis Berlin ; puis build
cd /home/user/wt/integration-4
L=/dev/shm/a1/schwer.log
G2="src/modules/tagesbericht/__tests__/netz-eskalation-1204-pglite.test.js src/lib/zwilling/__tests__/netz-zwilling-verlauf-g2-t0-1204-pglite.test.js src/modules/tagesbericht/__tests__/netz-eskalation-deckel-1204-pglite.test.js src/lib/zwilling/__tests__/zwilling-eskalation-1204-gleich-pglite.test.js"
echo "#### attend le verrou $(date -u +%H:%M:%S) HEAD $(git rev-parse --short=10 HEAD)" >> $L
(
 flock 9
 echo "#### verrou pris $(date -u +%H:%M:%S)" >> $L
 # preuve rouge d'avant : la garde des inverses jugée sur les inverses d'origine
 echo "== ROUGE-AVANT inverses d'origine TZ=UTC" >> $L
 A1_INV_DIR=/dev/shm/a1/inv-alt TZ=UTC timeout 1200 npx vitest run src/__tests__/m10-t45/a1-t45-inverse-garde-1204-pglite.test.js --maxWorkers=1 2>&1 | grep -E 'Tests  |×|✓' | cut -c1-200 >> $L
 for tz in UTC Europe/Berlin; do
  LISTE=$(cat /dev/shm/a1/schwer-liste.txt)
  [ $tz = Europe/Berlin ] && LISTE="$LISTE $G2"
  for f in $LISTE; do
   s=$(date +%s)
   r=$(TZ=$tz timeout 1800 npx vitest run $f --maxWorkers=1 2>&1 | grep -vE 'MaxListeners|trace-warnings')
   echo "== $tz $f $(( $(date +%s)-s ))s :: $(echo "$r" | grep -E '^ +Tests ' | tr -s ' ')" >> $L
   echo "$r" | grep -E '×|AssertionError|Error:|\[eskalation|T10-ZEIT|ms \(' | grep -v '✓' | cut -c1-300 | head -15 >> $L
  done
 done
 echo "== BUILD $(date -u +%H:%M:%S)" >> $L
 timeout 1800 npx vite build --outDir /dev/shm/a1/dist --emptyOutDir > /dev/shm/a1/build.log 2>&1; echo "build exit $? assets $(ls /dev/shm/a1/dist/assets | wc -l)" >> $L
 echo "#### FIN $(date -u +%H:%M:%S)" >> $L
) 9>>/tmp/m10-banc.lock
