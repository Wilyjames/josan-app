#!/bin/bash
# lauf-y.sh : zweite Seite, neue und berührte Proben zuerst, zwei Browser
S=/tmp/claude-0/s/431028195639/scratchpad; export KOPIE=${KOPIE:-$S/sinn/lauf-zwei2} JOSAN_APP=$S/wt-geste
bash $S/sinn/lauf-h96i.sh h96im test-38-rechte test-37-zuerst test-37-netz-weg test-37-vorlieben test-36-empfang test-36-liegt test-35-dingkarte test-35-haustakt test-34-fahrt test-33-handy test-31-blatt test-39-groessen
echo "== A FERTIG"
bash $S/sinn/lauf-h96i.sh h96im test-06 test-12-bezug test-13-zeit test-20-kosten test-23-stadt test-28-menues test-30-tastatur test-17-finger test-25-was-waere test-27-proben test-28-geldende test-29-zwei-wege test-26-projekt
echo "== B FERTIG"
bash $S/sinn/lauf-h96i.sh muster test-26-eine-rechnung
bash $S/sinn/lauf-h96i.sh h96im test-09-motoren test-19-krise test-21-voraus test-22-wache test-13b-verbunden test-11-machbar test-14-naechste test-01 test-02 test-03 test-04 test-05 test-18-zwei-probleme
bash $S/sinn/lauf-h96i.sh h96i test-10-einst
echo "== C FERTIG"
