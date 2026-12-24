#!/bin/bash
# karte-proben.sh <daten> <probe:breite> … : meine Proben, eine nach der anderen, Ausgabe nur in meinen Ordner
S=/tmp/claude-0/s/431028195639/scratchpad; B=$S/sinn/bau-karte; A=$S/sinn/karte-proben; mkdir -p $A/bilder; cd $B; D=$1; shift
export PS_LAUT=1 PS_DIREKT=$B/oeff PS_APP_DATEN=$S/prod/abn96/daten-$D.json PS_BILDER=$A/bilder
for f in "$@"; do t=${f%%:*}; b=${f##*:}; PS_NUR=$b timeout 600 node abnahme/$t.mjs probe-h96.html > $A/$D-$t-$b.txt 2>&1; echo "$t $b: $(grep -h 'in Ordnung\|NICHT\|FEHLER\|Error' $A/$D-$t-$b.txt | tail -1 | cut -c1-900)"; done
