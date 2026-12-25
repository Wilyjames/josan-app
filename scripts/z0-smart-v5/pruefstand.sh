#!/usr/bin/env bash
# Prüfstand für Wily : die App gebaut und geöffnet, erfundene Welt, ohne KI (Z0, 25.12.2026).
#   bash scripts/z0-smart-v5/pruefstand.sh <saetze.txt> <ausgabe-ordner> [an] [ohnebau]
# saetze.txt : je Zeile « profil|satz » (chefin, master, einsatzleiter, verwaltung, lohn, fuhrpark, kraftstoff, material, lnb, projektmanager, unterkunft, fahrgemeinschaft, qm, statistiker, teamleiter, ma).
# « an » schaltet den Leser ein (josan:wily_trainiert_1225) ; « ohnebau » nimmt den Bau vom letzten Mal (für aus/an auf demselben Stand).
# Ausgabe : <ordner>/antworten.json, je Satz { p, q, art: antwort|karte|schirm|nichts, r: Text }. 200 Sätze dauern etwa vier Minuten nach dem Bau. Zwei Hälften laufen nebeneinander, nicht mehr.
set -euo pipefail
SAETZE=$(realpath "$1"); mkdir -p "$2"; AUS=$(realpath "$2"); shift 2; cd "$(dirname "$0")/../.."
AN=""; BAU=1; for a in "$@"; do [ "$a" = an ] && AN=1; [ "$a" = ohnebau ] && BAU=""; done
export UHR=${UHR:-2026-12-24T22:30:00+01:00} BANK_TMP=${BANK_TMP:-/tmp/wily-pruefstand}; mkdir -p "$BANK_TMP"
export DIST=${DIST:-$BANK_TMP/dist} SAAT=$PWD/scripts/z0-smart-v5/saat-rechte.sql KARTE=$AUS/schluessel.tsv
grep -v '^josan:wily_trainiert_1225' scripts/z0-smart-v5/schluessel.tsv > "$KARTE"; if [ -n "$AN" ]; then printf 'josan:wily_trainiert_1225\tan\n' >> "$KARTE"; fi
if [ -n "$BAU" ]; then node -e 'import(process.cwd()+"/scripts/planspiel-abnahme-1222/bank.mjs").then((m) => { m.appBauen({ dist: process.env.DIST }); process.exit(0); })'; fi
python3 - "$SAETZE" "$AUS" <<'P'
import sys, collections
z = [l.strip() for l in open(sys.argv[1]) if '|' in l]; c = collections.Counter(l.split('|')[0] for l in z); t = [[], []]
for p, _ in c.most_common(): min(t, key=len).extend(l for l in z if l.split('|')[0] == p)
for i in (0, 1): open(f'{sys.argv[2]}/teil{i+1}.txt', 'w').write(''.join(l + '\n' for l in t[i]))
P
node scripts/z0-smart-v5/saetze.mjs "$AUS/r1.json" "$AUS/teil1.txt" > "$AUS/l1.log" 2>&1 & A=$!; sleep 45
if [ -s "$AUS/teil2.txt" ]; then node scripts/z0-smart-v5/saetze.mjs "$AUS/r2.json" "$AUS/teil2.txt" > "$AUS/l2.log" 2>&1; else echo '[]' > "$AUS/r2.json"; fi; wait $A
python3 -c "import json,sys; d=sys.argv[1]; r=[x for i in (1,2) for x in json.load(open(f'{d}/r{i}.json')) if x.get('q')]; json.dump(r,open(d+'/antworten.json','w'),ensure_ascii=False,indent=1); print(len(r),'Antworten in',d+'/antworten.json')" "$AUS"
