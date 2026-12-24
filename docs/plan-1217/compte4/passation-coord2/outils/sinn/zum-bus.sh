#!/bin/bash
# zum-bus.sh : die Quellen von bau-eins in seite/ des Bus legen (nur Text-Quellen ; keine Daten, keine Bauergebnisse, kein Rechenkern)
S=/tmp/claude-0/s/431028195639/scratchpad; Q=$S/sinn/bau-eins; Z=$S/bus/docs/plan-1217/planspiel-direkt-1223/seite; set -e
( cd $Q && find . -type f ! -path './oeff/*' ! -path './dat/*' ! -path './echt/*' ! -path './kern/*' ! -path './abnahme/bilder/*' ! -path '*/__pycache__/*' ! -name 'bau?.txt' ! -name 'probe*' ! -name 'daten-*' ! -name '*.webp' ! -name '*.woff2' ! -name '*.png' ! -name '*.orig' ! -name '*.rej' ) | while read -r f; do cmp -s "$Q/$f" "$Z/$f" || { mkdir -p "$Z/$(dirname "$f")"; cp "$Q/$f" "$Z/$f"; echo "neu: $f"; }; done
# nichts Echtes darf mitgehen: kein Name eines Mitarbeiters, keine Adresse des Servers
grep -rlE 'https://[a-z]{20}\.supabase\.co' "$Z" && { echo "ABBRUCH: Serveradresse in den Quellen"; exit 1; }; echo "Quellen im Bus: $(cd $Z && find . -type f | wc -l) Dateien"
