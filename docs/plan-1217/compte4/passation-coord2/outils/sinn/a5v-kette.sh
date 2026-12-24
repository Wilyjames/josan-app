#!/bin/bash
# a5v-kette.sh : wartet auf den ersten Lauf, spielt dann die letzte Fassung und die vier Gegenproben, eine nach der anderen
S=/tmp/claude-0/s/431028195639/scratchpad
for i in $(seq 1 200); do [ "$(grep -c '' $S/sinn/a5v-lauf1.txt)" -ge 7 ] && break; sleep 3; done
SEITE=$S/sinn/lauf-a5-voraus-b ZUGLEICH=1 bash $S/prod/abn96/direkt.sh a5voraus test-21-voraus:1440 test-21-voraus:390 test-13b-verbunden:390 test-13-zeit:1440 test-07:1440 > $S/sinn/a5v-lauf2.txt 2>&1
cp $S/prod/abn96/daten-a5voraus.json $S/prod/abn96/daten-a5vgegen.json
for m in A B C D; do echo "== Gegenprobe $m" >> $S/sinn/a5v-lauf3.txt; SEITE=$S/sinn/a5v-gegen/$m ZUGLEICH=1 bash $S/prod/abn96/direkt.sh a5vgegen test-21-voraus:1440 >> $S/sinn/a5v-lauf3.txt 2>&1; grep "^!!" $S/prod/abn96/direkt-a5vgegen/test-21-voraus-1440.txt | cut -c1-90 >> $S/sinn/a5v-lauf3.txt; done
SEITE=$S/sinn/lauf-a5-voraus-b ZUGLEICH=1 bash $S/prod/abn96/direkt.sh a5voraus test-09-motoren:1440 test-12-bezug:390 test-06:390 test-09-motoren:390 test-08:390 test-16-gelesen:390 > $S/sinn/a5v-lauf4.txt 2>&1
