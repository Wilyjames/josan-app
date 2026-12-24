#!/bin/bash
# lauf-final.sh : alle Proben an der Fassung, die gelegt werden soll (zwei Browser), dann die Prüfstände
S=/tmp/claude-0/s/431028195639/scratchpad; cd $S/sinn
bash lauf-h96i.sh muster test-26-eine-rechnung test-25-stellen
bash lauf-h96i.sh h96im test-22b-neuer-stand test-25-stellen test-23-stadt test-24-erstes-oeffnen test-16-gelesen test-21-voraus test-19-krise test-22-wache test-18-zwei-probleme test-06 test-11-machbar test-14-naechste test-12-bezug test-15-vollbild test-17-finger test-01 test-02 test-03 test-04 test-05 test-07 test-09-motoren test-13b-verbunden test-20-kosten test-08 test-13-zeit
bash lauf-h96i.sh h96i test-10-einst
echo GANZ-FERTIG $(date +%H:%M:%S)
