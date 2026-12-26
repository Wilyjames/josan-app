#!/bin/bash
# Die Fassung der App: schneiden, Rauchprobe, eigene Zusagen, alle Proben unter den Regeln der App (dieselben Schritte wie „alles.sh app“, ohne auf „anonym“ zu warten)
A=/tmp/claude-0/s/982755148180/scratchpad; cd $A/final || exit 1; L=abnahme/lauf/final; H=final-kandidat.html; KOPF=$A/wt-h95/public/_headers
python3 bauen-app.py $H $A/app-fassung/ $A/prod/daten-echt.json > "$L/app-bau.txt" 2>&1 || { echo "APP: nicht gebaut"; exit 1; }
node $A/prod/server.mjs 8912 $A/app-fassung "$KOPF" > "$L/app-server.txt" 2>&1 & SRV=$!
sleep 1; export PS_APP_URL=http://127.0.0.1:8912/planspiel-fassung/ PS_APP_DATEN=$A/prod/daten-echt.json PS_BILDER=$A/final/abnahme/bilder-app
rm -rf "$PS_BILDER"; mkdir -p "$PS_BILDER"; rm -f "$L"/app-t*.txt
( node rauch.mjs $H 1440; node rauch.mjs $H 390 ) > "$L/app-rauch.txt" 2>&1
( node $A/prod/app-pruefen.mjs "$PS_APP_URL" "$PS_APP_DATEN" > "$L/app-eigen.txt" 2>&1; echo "Ausgang $?" >> "$L/app-eigen.txt" )
for f in $(ls abnahme/test-*.mjs | grep -v 'vor-'); do echo "$f 1440"; echo "$f 390"; done | xargs -P 4 -L1 sh -c 'n=$(basename "$2" .mjs | sed -E "s/^test-([0-9]+).*/\1/"); PS_NUR=$3 timeout 600 node "$2" "$0" > "$1/app-t$n-$3.txt" 2>&1' "$H" "$L"
kill $SRV 2>/dev/null; grep -h "in Ordnung\|NICHT\|FEHLER" "$L"/app-t*.txt > "$L/app-proben.txt" 2>/dev/null; cat "$L/app-rauch.txt"; tail -2 "$L/app-eigen.txt"; cut -c1-160 "$L/app-proben.txt"; echo "Ende $(date +%H:%M:%S)"
