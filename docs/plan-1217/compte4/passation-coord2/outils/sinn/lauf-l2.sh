#!/bin/bash
# lauf-l2.sh : die gelieferte kleine Seite (280b5e59) zu Ende prüfen
S=/tmp/claude-0/s/431028195639/scratchpad; export KOPIE=$S/sinn/lauf-h96l2 JOSAN_APP=$S/wt-geste
bash $S/sinn/lauf-h96i.sh h96im test-08 test-29-leiste
(cd $KOPIE; node pruefen-direkt.mjs oeff $S/sinn/stellen/muster 2>&1 | tail -2; node pruefen-gesten.mjs oeff $S/sinn/stellen/d-h96im 2>&1 | grep -v "^TEXT" | sed -E 's/\{"art.*//' | tail -3) | cut -c1-200
echo "GANZ-FERTIG $(date +%H:%M:%S)"
