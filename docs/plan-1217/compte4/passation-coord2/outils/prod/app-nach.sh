#!/bin/bash
# app-nach.sh <n°…> : einzelne Proben auf der Fassung der App nachholen (eigener Server, dieselben Regeln, dieselben Protokolle)
A=/tmp/claude-0/s/431028195639/scratchpad; cd $A/final || exit 1; L=abnahme/lauf/final; H=final-kandidat.html; P=${PORT_APP:-8913}
node $A/prod/server.mjs $P $A/app-fassung "$A/wt-h95/public/_headers" > /dev/null 2>&1 & SRV=$!; sleep 1
export PS_APP_URL=http://127.0.0.1:$P/planspiel-fassung/ PS_APP_DATEN=$A/prod/daten-echt.json PS_BILDER=$A/final/abnahme/bilder-app
for n in "$@"; do f=$(ls abnahme/test-$n*.mjs | grep -v vor- | head -1); echo "$f 1440"; echo "$f 390"; done | xargs -P 2 -L1 sh -c 'n=$(basename "$2" .mjs | sed -E "s/^test-([0-9]+).*/\1/"); PS_NUR=$3 timeout 600 node "$2" "$0" > "$1/app-t$n-$3.txt" 2>&1' "$H" "$L"
kill $SRV 2>/dev/null; for n in "$@"; do cat $L/app-t$n-*.txt | grep -E "in Ordnung|NICHT|FEHLER" | cut -c1-200; done; echo "Ende $(date +%H:%M:%S)"
