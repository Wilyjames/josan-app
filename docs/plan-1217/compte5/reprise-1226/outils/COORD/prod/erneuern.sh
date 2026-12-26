#!/bin/bash
# erneuern.sh : frische Daten der Produktion in die laufende Fassung des Planspiels legen (kein neues Programm, keine Pose).
# Lesen (nur SELECT) → alle Blöcke rechnen → Kontrolle → packen → laden und Hauptwege in zwei Größen → große Zahlen mit den letzten vergleichen → hinterlegen.
# Abbruch vor dem Hinterlegen, wenn etwas nicht stimmt. Umgebung: SUPABASE_ACCESS_TOKEN (nur der Name).  ERNEUERN_TROCKEN=1 legt nichts hin.  KETTE_ROH=<ordner> liest nicht neu.
A=/tmp/claude-0/s/982755148180/scratchpad; P=$A/prod; Z=$(date +%m%d-%H%M); D=$P/daten-lauf/$Z; mkdir -p "$D/bau"; LOG=$D/protokoll.txt; exec > >(tee -a "$LOG") 2>&1
halt() { echo "ABBRUCH: $1 · nichts hinterlegt"; exit 1; }
CODE=$(curl -s https://josan-cockpit.de/planspiel-fassung/version.json | python3 -c "import json,sys;print(json.load(sys.stdin)['code'])") || halt "Fassung in der Produktion nicht gelesen"
HIER=$(python3 -c "import json;print(json.load(open('$A/app-fassung/version.json'))['code'])"); [ "$CODE" = "$HIER" ] || halt "In der Produktion steht $CODE, hier liegt $HIER"
echo "Fassung $CODE · Beginn $(date +%H:%M:%S)"
bash $A/kette/neu.sh "$D/ausgabe" > "$D/kette.txt" 2>&1; tail -1 "$D/kette.txt" | cut -c1-200; grep -q '^FERTIG' "$D/kette.txt" || halt "Kette nicht fertig: $(tail -1 "$D/kette.txt" | cut -c1-200)"
grep -h 'kontrolle: ' "$D/kette.txt" | grep -q ' 0 Fehler.* 0 abweichend' || halt "Kontrolle nicht sauber: $(grep -h 'kontrolle: ' "$D/kette.txt" | cut -c1-200)"
cp "$D"/ausgabe/echt/bau/{haeuser,rest}.json "$D"/ausgabe/echt/bau/zusatz-*.json "$D/bau/" || halt "Blöcke fehlen"
python3 $P/daten-packen.py "$D/bau" $A/app-fassung/version.json "$D/daten.json" $A/final/final-kandidat.html "$D/probe.html" || halt "nicht gepackt"
python3 $P/zahlen-vergleich.py $P/daten-lauf/zuletzt "$D/bau" || halt "große Zahlen springen (siehe oben): erst ansehen"
( cd $A/final && node rauch.mjs "$D/probe.html" 1440; node rauch.mjs "$D/probe.html" 390 ) > "$D/rauch.txt" 2>&1; cut -c1-200 "$D/rauch.txt"; [ "$(grep -c 'Fehler: 0 ' "$D/rauch.txt")" = 2 ] || halt "Rauchprobe nicht sauber"
[ -n "$ERNEUERN_TROCKEN" ] && { echo "TROCKEN: nichts hinterlegt"; exit 0; }
node $P/hochladen.mjs uvtruhrykxkvjutbzkup "$D/daten.json" || halt "nicht hinterlegt"
ln -sfn "$D/bau" $P/daten-lauf/zuletzt; cp "$D/daten.json" $P/daten-echt.json; echo "HINTERLEGT $(date +%H:%M:%S)"
