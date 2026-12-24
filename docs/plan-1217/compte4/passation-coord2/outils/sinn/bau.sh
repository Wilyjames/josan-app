#!/bin/bash
# bau.sh <ordner> : baut die Seite aus GENAU diesem Ordner (Quellen dort ändern) nach <ordner>/oeff. Rührt den Bus und public/ nicht an.
B=$1; set -e; cd $B; for q in $(grep -v "^#" reihenfolge.txt | sed "s/^!//" | tr -d "\r"); do [ -e "$q" ] || echo "FEHLT IN reihenfolge.txt: $q"; done; python3 bauen.py probe-h96.html > $B/bau1.txt 2>&1 || { tail -5 $B/bau1.txt; exit 1; }
rm -rf oeff && mkdir oeff && python3 bauen-app.py probe-h96.html oeff daten-h96.json > $B/bau2.txt 2>&1 || { tail -5 $B/bau2.txt; exit 1; }
python3 direkt-bauen.py oeff > $B/bau3.txt 2>&1 || { tail -5 $B/bau3.txt; exit 1; }
for f in oeff/*.js; do node --check $f 2> $B/bau4.txt || { echo "SYNTAX $f: $(grep -m1 Error $B/bau4.txt)"; exit 1; }; done; echo "gebaut $(ls oeff | grep '^ps-.*js') $(date +%H:%M:%S)"
