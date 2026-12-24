#!/bin/bash
# liefern.sh <eingefrorene Kopie> [name, z. B. h96l] : genau die geprüfte Fassung nach prod/seite-bau-<name> legen (ohne Bilder und Daten der Proben), mit den Prüfungen, die vor dem Legen zählen
S=/tmp/claude-0/s/431028195639/scratchpad; K=$1; N=${2:-h96h}; Z=$S/prod/seite-bau-$N; set -e; [[ $N =~ ^h[0-9]+[a-z]*$ ]] || { echo "Name?"; exit 1; }
[ -d "$K/oeff" ] || { echo "keine gebaute Kopie: $K"; exit 1; }
case "$Z" in /tmp/claude-0/s/431028195639/scratchpad/prod/seite-bau-h9[0-9][a-z]*) rm -rf -- "$Z";; *) exit 1;; esac; mkdir -p "$Z"
tar -C "$K" --exclude='./abnahme/bilder' --exclude='./dat' --exclude='./bau*.txt' -cf - . | tar -C "$Z" -xf -
diff -rq "$K/oeff" "$Z/oeff" && echo "oeff: Datei für Datei gleich"
echo "Rechner: $(md5sum "$Z/kern/kern.js" | cut -c1-8) · App: $(cd $S/wt-geste && node scripts/planspiel-fassung/kern-bauen.mjs $S/sinn/kern-pruef.js >/dev/null 2>&1; md5sum $S/sinn/kern-pruef.js | cut -c1-8) @ $(git -C $S/wt-geste log -1 --format=%h)"
for d in daten-h96im daten-h96i daten-h96chef; do echo "Namen $d: $(node $S/sinn/namen-pruefen.mjs $S/prod/abn96/$d.json "$Z/oeff" 2>&1 | tail -1)"; done
echo "Serveradressen: $(grep -rhoE '[a-z0-9]{20}\.supabase\.co' "$Z/oeff" | wc -l) · Schlüssel: $(grep -rhoE 'eyJ[A-Za-z0-9_-]{20,}' "$Z/oeff" | wc -l)"
cat "$Z/oeff/version.json"; echo; (cd "$Z/oeff" && ls *.js *.css | tr '\n' ' '); echo
