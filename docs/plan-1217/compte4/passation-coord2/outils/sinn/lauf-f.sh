#!/bin/bash
S=/tmp/claude-0/s/431028195639/scratchpad
until grep -q G-FERTIG $S/sinn/lauf-g.txt; do sleep 2; done
export KOPIE=$S/sinn/lauf-h98b JOSAN_APP=$S/wt-hotma ZEICHEN=200
bash $S/sinn/lauf-h96i.sh h96im test-07:1440 test-07:390 test-23-stadt:1440 test-23-stadt:390 test-48-vier-funde:1440 test-48-vier-funde:390 test-26-tage:1440 test-26-tage:390 test-29-leiste:1440 test-29-leiste:390 test-30-tastatur:1440 test-30-tastatur:390 test-40-spielen:1440 test-40-spielen:390 test-40-faden:1440 test-40-faden:390 test-43-engpass:1440 test-43-engpass:390 test-53-schmal:360 test-52-name:1440 test-52-name:390 test-35-dingkarte:1440 test-13-zeit:1440 test-08:1440 test-08:390 test-24-erstes-oeffnen:360
bash $S/sinn/lauf-h96i.sh h96i test-10-einst:1440 test-10-einst:390
echo F-FERTIG
