#!/bin/bash
cd "$(dirname "$0")"; while pgrep -f "[s]uite-F.sh" >/dev/null; do sleep 5; done
grep -q "vielF FERTIG" ml/suite-F.out || { echo "vielF fehlt"; exit 1; }
node --max-old-space-size=11000 ../wilyf/scripts/wily-trainiert-1225/ueben.mjs --lehrer $PWD/ml/vielF.tsv --dim 84 --eimer 32768 --aus $PWD/ml/schueler-F.js > ml/schueler-F.log 2>&1 && node messen.mjs ml/schueler-C.js ml/schueler-E.js ml/schueler-F.js > ml/mess-schueler-F.txt 2>&1 && node beide.mjs ml/schueler-C.js ml/schueler-F.js >> ml/mess-schueler-F.txt; echo ENDE
