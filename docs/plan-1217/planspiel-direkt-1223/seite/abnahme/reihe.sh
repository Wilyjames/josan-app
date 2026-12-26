#!/bin/bash
# Die ganze Reihe auf einem festen Stand, drei Proben nebeneinander.
#   bash reihe.sh <commit> <neuer ordner> <breite> [<breite> …]      Breiten: 1440 390 360 1906
# Baut die Seite dieses Standes im neuen Ordner (löscht nichts) und schreibt <ordner>/ergebnis.txt.
# test-33 braucht die App: JOSAN_APP=<ordner der app> davor setzen.
# Es zählt die Zahl „x/y“, nicht der Ausgang: Manche Probe endet mit 0, obwohl etwas rot ist.
set -e; C=$1; W=$2; shift 2; [ -n "$1" ] && [ ! -e "$W" ] || { echo "reihe.sh <commit> <neuer ordner> <breite> …"; exit 2; }
R=$(git rev-parse --show-toplevel); mkdir -p "$W/bus" "$W/log" "$W/bilder"; W=$(cd "$W" && pwd); cd "$R"
B=docs/plan-1217; git archive "$C" $B/planspiel-direkt-1223 $B/maquette-1222/echt | tar -x -C "$W/bus"
git show 763332e1ca0:scripts/planspiel-direkt-abnahme-1223/seite-muster.sh > "$W/muster.sh"
bash "$W/muster.sh" "$W/bus" "$W/bau" > "$W/bau.txt"; cp "$R/$B/planspiel-direkt-1223/seite/abnahme/lib.mjs" "$W/bau/seite/abnahme/lib.mjs"
cat > "$W/eine.sh" <<'X'
#!/bin/bash
W=$1 n=$2 g=$3 o=$1/log/$2-$3.log; cd "$W/bau/seite"; export PS_NUR=$g PS_BILDER=$W/bilder
# die App für die Proben, die ihren echten Code lesen (29, 33): ein Ordner mit eingerichteten Paketen
if [ -z "$JOSAN_APP" ]; then for d in /home/user/app /home/user/josan-app; do [ -d "$d/node_modules" ] && [ -f "$d/src/modules/gemeinsam/zentralen.js" ] && export JOSAN_APP=$d && break; done; fi
# diese Proben brauchen eine Lesung mit nächster Woche. Alles erfunden ; neu holen: BANK_WELT=naechste node scripts/planspiel-direkt-1223/daten-holen.mjs (App), dann je Block gepackt
case $n in test-54*|test-55-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/seite/abnahme/daten-naechste.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-06|test-33-nur-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/seite/abnahme/daten-naechste.json timeout 600 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
# diese rechnen die Vergangenheit nach: dieselbe Lesung mit einer Geschichte (daten-verlauf.mjs)
test-12-*|test-13-*|test-21-*|test-50-neun-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten-verlauf.json timeout 600 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-10-einst|test-62-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?;;
test-32-*) PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung timeout 400 node abnahme/$n.mjs $W/bau/bloecke > "$o" 2>&1; r=$?;; *)
if [ $n = direkt ]; then timeout 600 node pruefen-direkt.mjs ../oeffentlich/planspiel-fassung ../muster > "$o" 2>&1; r=$?
else timeout 400 node abnahme/$n.mjs muster.html > "$o" 2>&1; r=$?
  # was die direkte Seite braucht, läuft an der direkten Seite: Die Probe sagt es selbst, oder sie prüft dort mehr (direktDa)
  if grep -qE 'PS_DIREKT|ERR_INVALID_ARG_TYPE|direkten Seite' "$o" || grep -qE 'process.env.PS_DIREKT \|\||mitD3' abnahme/$n.mjs; then PS_DIREKT=$W/bau/oeffentlich/planspiel-fassung PS_APP_DATEN=$W/bau/daten.json timeout 400 node abnahme/$n.mjs > "$o" 2>&1; r=$?; fi; fi;; esac
z=$(grep -oE '[0-9]+/[0-9]+ (in Ordnung|erfüllt|FEHLER)|[0-9]+ von [0-9]+ erfüllt|^GRÜN.*' "$o" | tail -1); [ $r = 124 ] && z="$z ZEIT ABGELAUFEN"; echo "$n@$g ${z:-ohne Zahl, Ausgang $r}"
X
chmod +x "$W/eine.sh"; cd "$W/bau/seite"; node abnahme/daten-verlauf.mjs abnahme/daten-naechste.json "$W/bau/daten-verlauf.json" >> "$W/bau.txt"; mkdir -p "$W/bau/bloecke" abnahme/bilder
node -e 'const f=require("fs"),z=require("zlib"),P=JSON.parse(f.readFileSync("../daten.json","utf8"));for(const k of ["d1","d2","d3"]){const s=String(P[k]).trim();f.writeFileSync("../bloecke/"+k+".json",s[0]==="{"?s:z.inflateRawSync(Buffer.from(s,"base64")))}'
 python3 direkt-bauen.py "$W/bau/oeffentlich/planspiel-fassung" >> "$W/bau.txt"
for g in "$@"; do case $g in 1440|390) echo "direkt $g";; esac; for t in abnahme/test-*.mjs; do echo "$(basename $t .mjs) $g"; done; done | xargs -P 3 -L 1 "$W/eine.sh" "$W" | tee "$W/ergebnis.txt"
