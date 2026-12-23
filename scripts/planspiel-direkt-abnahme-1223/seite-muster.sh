#!/bin/bash
# C2-PLAN-ABNAHME · 23.12.2026 — la vraie page du bus montée avec l'exemplaire ANONYME (muster/), pour essayer les gestes sans l'app.
#   bash seite-muster.sh <dossier du bus> <dossier de travail>   → <travail>/oeffentlich/planspiel-fassung/ et <travail>/daten.json
set -e; B="$1/docs/plan-1217"; W="$2"; [ -d "$B/planspiel-direkt-1223/seite" ] && [ -n "$W" ] || { echo "usage : seite-muster.sh <bus> <travail>"; exit 2; }
mkdir -p "$W/seite/echt/bau" "$W/muster" "$W/oeffentlich/planspiel-fassung"
cp -r "$B/planspiel-direkt-1223/seite/." "$W/seite/"; for f in logo-gold.png inter-latin.woff2 stadt.webp module.json stadt.json; do [ -f "$W/seite/$f" ] || cp "$B/maquette-1222/echt/$f" "$W/seite/"; done
node "$B/planspiel-direkt-1223/muster/auspacken.mjs" "$W/muster" > /dev/null
cp "$W/muster/d1.json" "$W/seite/echt/bau/haeuser.json"; cp "$W/muster/d2.json" "$W/seite/echt/bau/rest.json"
node -e 'const f=require("fs"),d=JSON.parse(f.readFileSync(process.argv[1]));d.vorab={};for(const k in d)f.writeFileSync(process.argv[2]+"/zusatz-"+k+".json",JSON.stringify(d[k]))' "$W/muster/d3.json" "$W/seite/echt/bau"
# comme dans l'app (direkt/bauer/vorab.js) : aucun état calculé d'avance, le Worker de la page le fait ; l'ancien état du muster donnerait des 0 faux
# l'exemplaire anonyme n'a pas la liste « avec quel Fall un profil commence » (Z_profil) : ici, par règle, le premier Fall de chaque profil
[ -f "$W/seite/echt/bau/zusatz-profil.json" ] || node -e 'const f=require("fs"),r=JSON.parse(f.readFileSync(process.argv[1]));const l="gf tl ad el lo vw ln pm qm st fp fg uk ma kr mi sa".split(" ");f.writeFileSync(process.argv[2],JSON.stringify({liste:l.map((c)=>[c,(r.f.find((x)=>x.p.includes(c))||{}).id||null])}))' "$W/muster/d2.json" "$W/seite/echt/bau/zusatz-profil.json"
sed -i "s#/WERKSTATT/maq/stadt.json#$W/seite/stadt.json#" "$W/seite/bauen.py"
cd "$W/seite" && python3 bauen.py muster.html && python3 bauen-app.py muster.html "$W/oeffentlich/planspiel-fassung" "$W/daten.json" && python3 direkt-bauen.py "$W/oeffentlich/planspiel-fassung" > /dev/null
