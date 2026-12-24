#!/bin/bash
# lauf-z.sh : die zweite Seite, alles, der Reihe nach (zuerst, was die Vereinigung berührt), zwei Browser
S=/tmp/claude-0/s/431028195639/scratchpad; export KOPIE=${KOPIE:-$S/sinn/lauf-zwei} JOSAN_APP=$S/wt-geste
bash $S/sinn/lauf-h96i.sh h96im test-23-stadt test-15-vollbild test-07 test-16-gelesen test-24-erstes-oeffnen test-28 test-27 test-28-menues test-26-tage test-29-leiste
echo "== A FERTIG"
bash $S/sinn/lauf-h96i.sh h96im test-22b-neuer-stand test-25-stellen test-20-kosten test-13-zeit test-27-zurueck test-08 test-17-finger test-30-tastatur test-25-was-waere test-27-proben test-28-geldende test-29-zwei-wege test-26-projekt
echo "== B FERTIG"
bash $S/sinn/lauf-h96i.sh muster test-26-eine-rechnung
bash $S/sinn/lauf-h96i.sh h96im test-09-motoren test-19-krise test-21-voraus test-22-wache test-13b-verbunden test-06 test-11-machbar test-14-naechste test-12-bezug test-01 test-02 test-03 test-04 test-05 test-18-zwei-probleme
bash $S/sinn/lauf-h96i.sh h96i test-10-einst
echo "== C FERTIG"
cd $KOPIE; for q in "test-31-blatt 390" "test-33-nur-ansehen 390" "test-33-nur-ansehen 1440"; do set -- $q; ZEIT=590 LANG_Z=400 bash $S/sinn/eine.sh $1.mjs $2 h96im $KOPIE zwei 2>&1 | tail -6; done
for p in pruefen-direkt pruefen-antwort pruefen-zeit-neu; do echo "$p: $(timeout 500 node $p.mjs oeff $S/sinn/stellen/muster 2>&1 | grep -v '^TEXT' | tail -3 | cut -c1-200 | tr '\n' '|')"; done
echo "pruefen-gesten: $(timeout 500 node pruefen-gesten.mjs oeff $S/sinn/stellen/d-h96im 2>&1 | grep -v '^TEXT' | sed -E 's/\{"art.*//' | tail -1)"
for p in ausfall-direkt faelle-ungelesen krise-lesen; do echo "$p: $(timeout 500 node abnahme/$p.mjs oeff $S/sinn/stellen/muster 2>&1 | grep -v '^TEXT' | tail -2 | cut -c1-200 | tr '\n' '|')"; done
echo "GANZ-FERTIG $(date +%H:%M:%S)"
