#!/bin/bash
# eine.sh <test.mjs> <breite> <daten> [ordner der Seite] : eine Probe an einer Größe, laut
S=/tmp/claude-0/s/431028195639/scratchpad; T=$1; W=$2; D=$3; B=${4:-$S/sinn/bau-eins}; O=$S/sinn/stellen/bilder/${5:-einzeln}; mkdir -p $O; cd $B
PS_NUR=$W PS_LAUT=1 PS_DIREKT=$B/oeff PS_APP_DATEN=$S/prod/abn96/daten-$D.json PS_BILDER=$O timeout ${ZEIT:-560} node abnahme/$T probe-h96.html 2>&1 | grep -v "^TEXT" | cut -c1-${LANG_Z:-900}
