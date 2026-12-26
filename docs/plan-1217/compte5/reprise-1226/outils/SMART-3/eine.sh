#!/bin/bash
W=$1 n=$2 g=$3 o=$1/log/$2-$3.log; cd "$W/bau/seite"; export PS_NUR=$g PS_BILDER=$W/bilder
# die App für die Proben, die ihren echten Code lesen (29, 33): ein Ordner mit eingerichteten Paketen
if [ -z "$JOSAN_APP" ]; then for d in /home/user/app /home/user/josan-app; do [ -d "$d/node_modules" ] && [ -f "$d/src/modules/gemeinsam/zentralen.js" ] && export JOSAN_APP=$d && break; done; fi
# diese Proben brauchen eine Lesung mit nächster Woche. Alles erfunden ; neu holen: BANK_WELT=naechste node scripts/planspiel-direkt-1223/daten-holen.mjs (App), dann je Block gepackt
case $n in test-54*|test-55-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/seite/abnahme/daten-naechste.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-06|test-33-nur-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/seite/abnahme/daten-naechste.json timeout 600 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
# diese rechnen die Vergangenheit nach: dieselbe Lesung mit einer Geschichte (daten-verlauf.mjs)
test-12-*|test-13-*|test-21-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten-verlauf.json timeout 600 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-10-einst|test-62-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-32-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung timeout 400 node abnahme/$n.mjs $W/bau/bloecke > "$o" 2>&1; r=$?;; *)
if [ $n = direkt ]; then timeout 600 node pruefen-direkt.mjs ../oeffentlich/planspiel-fassung ../muster > "$o" 2>&1; r=$?
else timeout 400 node abnahme/$n.mjs muster.html > "$o" 2>&1; r=$?
  # was die direkte Seite braucht, läuft an der direkten Seite: Die Probe sagt es selbst, oder sie prüft dort mehr (direktDa)
  if grep -qE 'PS_DIREKT|ERR_INVALID_ARG_TYPE|direkten Seite' "$o" || grep -q 'process.env.PS_DIREKT ||' abnahme/$n.mjs; then PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?; fi; fi;; esac
z=$(grep -oE '[0-9]+/[0-9]+ (in Ordnung|erfüllt)|[0-9]+ von [0-9]+ erfüllt|^GRÜN.*' "$o" | tail -1); [ $r = 124 ] && z="$z ZEIT ABGELAUFEN"; echo "$n@$g ${z:-ohne Zahl, Ausgang $r}"
