#!/bin/bash
S=/tmp/claude-0/s/431028195639/scratchpad; export JOSAN_APP=$S/wt-geste ZEICHEN=160
KOPIE=$S/sinn/lauf-fix4 bash $S/sinn/lauf-h96i.sh h96im test-40-spielen; echo FIX-FERTIG
KOPIE=$S/sinn/lauf-zwei8 bash $S/sinn/lauf-h96i.sh h96im test-48-vier-funde test-44-einseite test-47-ketten test-46-wissen test-36-innen test-37-zuerst test-29-leiste test-24-erstes-oeffnen test-41-aufbau test-28-menues test-23-stadt test-35-dingkarte test-40-spielen test-38-rechte test-33-nur-ansehen
echo Y2-FERTIG
