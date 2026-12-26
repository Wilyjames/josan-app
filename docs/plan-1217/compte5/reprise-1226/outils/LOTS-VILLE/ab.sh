#!/bin/bash
# ab.sh <Runden> <Mal> <distA> <distB> : abwechselnd vorher/nachher, Telefon langsam
S=/tmp/claude-0/s/414782769455/scratchpad; cd /home/user/zugk; export BANK_TMP=$S/bank
for i in $(seq $1); do for d in $3 $4; do echo "$d $(node scripts/planspiel-fassung/oeffnen.mjs --dist $S/bank/$d --karte $S/karte-ruhe.tsv --ohne planspiel:vorbereiten_1224 --breite 390 --cpu 4 --kbs 1500 --netz 150 --mal $2 --faelle sofort 2>&1 | grep -E "sichtbar|Fehler|Error" | cut -c1-420)"; done; done
