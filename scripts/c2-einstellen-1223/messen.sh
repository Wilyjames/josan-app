#!/bin/sh
# C2-EINSTELLEN (23.12.2026) : mesure tous les réglages (environ 12 min) et bâtit l'Excel. Aucun réseau, aucune vraie base.
#   sh scripts/c2-einstellen-1223/messen.sh <dossier de sortie> [heute.json]      heute.json : heute-lesen.sql joué en lecture seule sur la vraie base
set -e
D=$(mkdir -p "$1" && cd "$1" && pwd); T=src/__tests__/c2-einstellen-1223
AUS="$D/zw.json" AUSZ="$D/zz.json" AUS2="$D/rg.json" AUS3="$D/sp.json" AUS4="$D/sv.json" TZ=${TZ:-Europe/Berlin} npx vitest run --maxWorkers=3 $T/einstellung-wirkt-zwilling.test.js $T/einstellung-wirkt-regeln.test.js $T/einstellung-wirkt-speicher.test.js $T/einstellung-wirkt-server.test.js
node --input-type=module -e 'import fs from "node:fs"; const m = await import(process.cwd() + "/src/modules/lohn/einstellungen/katalog.js"); fs.writeFileSync(process.argv[1], JSON.stringify(m.LOHN_EINSTELLUNGEN.map((e) => ({ id: e.id, name: e.label, satz: e.erklaerung }))))' "$D/lohn.json"
python3 scripts/c2-einstellen-1223/excel-einstellungen.py --daten "$D" ${2:+--heute "$2"} --aus "$D/JOSAN-Einstellungen.xlsx"
