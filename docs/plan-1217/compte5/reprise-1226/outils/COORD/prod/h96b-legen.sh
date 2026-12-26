#!/bin/bash
# h96b-legen.sh <kopie> <worktree> : die gebaute direkte Fassung aus <kopie>/oeff nach public/planspiel-fassung legen ; index.html, version.json und die Dateien von h95 bleiben
S=/tmp/claude-0/s/982755148180/scratchpad; B=$1; Z=$2/public/planspiel-fassung; set -e; cd $B
D="direkt.html stadt.html $(cd oeff && ls buehne-*.js direkt-*.js direkt-*.css) $(cd oeff && grep -ohE '/planspiel-fassung/(kern|ps|stadt|umland)-[A-Za-z0-9._-]+' stadt.html direkt.html direkt-*.js | sed 's#.*/##' | sort -u | tr '\n' ' ')"; D=$(echo $D)
cd $Z && H="index.html version.json $(grep -ohE '/planspiel-fassung/[A-Za-z0-9._-]+\.(js|css|webp)' index.html $(grep -ohE 'ps-[0-9a-f]{8}\.js' index.html) | sed 's#.*/##' | sort -u)"; H=$(echo $H); for f in $(ls); do echo " $H $D " | grep -q " $f " || { echo "weg: $f"; rm -- "$Z/$f"; }; done
for f in $D; do cmp -s $B/oeff/$f $Z/$f || { cp $B/oeff/$f $Z/$f; echo "gelegt: $f"; }; done; ls $Z | tr '\n' ' '
