#!/bin/bash
cd /home/user/wt-tempo
P=/tmp/claude-0/-home-user-josan-finanzportal/96dbc010-bd3b-5c5b-9c2e-1b991455d0cf/scratchpad/P
O=$P/kette-out.txt; : > $O
L=$P/gleich-final.log; rm -f $L
T=src/modules/tagesbericht/__tests__; Z=src/lib/zwilling/__tests__
for f in $T/netz-steuerung-tempo-1204-aus.test.jsx $T/netz-steuerung-tempo-1204-aus-klick.test.jsx $T/netz-steuerung-tempo-1204.test.jsx \
         $T/netz-steuerung.test.jsx $T/netz-steuerung-aus.test.jsx $T/netz-steuerung-echt-1202.test.jsx \
         $T/netz-simulationsbericht.test.jsx $T/netz-simulationsbericht-echt.test.jsx $T/netz-simulationsbericht-2.test.jsx; do
  echo "== $f" >> $O; timeout 900 npx vitest run $f 2>&1 | grep -E "Tests +[0-9]|FAIL|AssertionError" | head -4 >> $O
done
for f in $Z/netz-regler-simulation.test.js $Z/netz-simulationsbericht.test.js $Z/netz-simulationsbericht-echt.test.js $T/netz-steuerung.test.jsx $T/netz-steuerung-echt-1202.test.jsx $Z/netz-zwilling-gleichlauf-1201-pglite.test.js; do
  echo "== SHIM $f" >> $O; TEMPO_GLEICH_LOG=$L timeout 1500 npx vitest run --config $Z/tempo-gleich.config.mjs $f 2>&1 | grep -E "Tests +[0-9]|TEMPO-GLEICH|FAIL|AssertionError" | head -4 >> $O
done
echo "== GLEICH-BENCH" >> $O
timeout 3000 npx vitest run $Z/zwilling-steuerung-tempo-1204-gleich-pglite.test.js > $P/gleich-bench-final.txt 2>&1
grep -E "Tests +[0-9]|FAIL|AssertionError" $P/gleich-bench-final.txt | head -4 >> $O
echo FERTIG >> $O
