#!/bin/bash
# h96-seite.sh <worktree> : Rechner aus den Modulen des Worktree bauen, Seite aus seite/ des Busses bauen, die Dateien der direkten Fassung in public/planspiel-fassung legen. index.html, version.json und die Dateien von h95 bleiben.
S=/tmp/claude-0/s/431028195639/scratchpad; W=${1:-$S/wt-h94}; B=$S/prod/seite-bau-h96; Q=$S/bus/docs/plan-1217/planspiel-direkt-1223/seite; Z=$W/public/planspiel-fassung; set -e
for f in $(cd $Q && find . -type f | grep -v "^./kern/kern.js$\|__pycache__"); do cmp -s $Q/$f $B/$f || { mkdir -p $B/$(dirname $f); cp $Q/$f $B/$f; echo "neu: $f"; }; done
( cd $W && node scripts/planspiel-fassung/kern-bauen.mjs $B/kern/kern.js )
cd $B && node kern/vorab.mjs 2>&1 | tail -1 | cut -c1-160; python3 bauen.py probe-h96.html > /tmp/bau-h96.txt; tail -2 /tmp/bau-h96.txt | cut -c1-200
rm -rf oeff && mkdir oeff && python3 bauen-app.py probe-h96.html oeff daten-h96.json > /tmp/bau-h96a.txt; python3 direkt-bauen.py oeff > /tmp/bau-h96b.txt; tail -3 /tmp/bau-h96b.txt | cut -c1-200
D="direkt.html stadt.html $(cd oeff && ls buehne-*.js direkt-*.js direkt-*.css) $(cd oeff && grep -ohE '/planspiel-fassung/(kern|ps|stadt|umland)-[A-Za-z0-9._-]+' stadt.html direkt.html direkt-*.js | sed 's#.*/##' | sort -u | tr '\n' ' ')"; D=$(echo $D)
# alte Dateien der direkten Fassung weg, die von h95 (aus index.html) bleiben
cd $Z && H="index.html version.json $(grep -ohE '/planspiel-fassung/[A-Za-z0-9._-]+\.(js|css|webp)' index.html $(grep -ohE 'ps-[0-9a-f]{8}\.js' index.html) | sed 's#.*/##' | sort -u)"; H=$(echo $H); for f in $(ls); do echo " $H $D " | grep -q " $f " || { echo "weg: $f"; rm -- "$Z/$f"; }; done
for f in $D; do cmp -s $B/oeff/$f $Z/$f || { cp $B/oeff/$f $Z/$f; echo "gelegt: $f"; }; done; ls $Z | tr '\n' ' '
