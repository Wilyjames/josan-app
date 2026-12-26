#!/bin/bash
# proben-lauf.sh <seite.html> <ordner-protokolle> <ordner-bilder> <zugleich> [nummern…] : alle Proben (1440 und 390) auf einer Seite
A=/tmp/claude-0/s/982755148180/scratchpad; cd $A/final || exit 1; H="$1"; L="$2"; export PS_BILDER="$3"; Z="$4"; shift 4; mkdir -p "$L" "$PS_BILDER"
liste() { if [ $# -gt 0 ]; then for n in "$@"; do ls abnahme/test-$n*.mjs | grep -v 'vor-' | head -1; done; else ls abnahme/test-*.mjs | grep -v 'vor-'; fi; }
for f in $(liste "$@"); do echo "$f 1440"; echo "$f 390"; done | xargs -P "$Z" -L1 sh -c 'n=$(basename "$2" .mjs | sed -E "s/^test-([0-9]+).*/\1/"); PS_NUR=$3 timeout 600 node "$2" "$0" > "$1/t$n-$3.txt" 2>&1' "$H" "$L"
grep -h "in Ordnung\|FEHLER" "$L"/t*.txt | cut -c1-200 > "$L/alle.txt"; echo "gut $(grep -c 'in Ordnung' "$L/alle.txt") · nicht gut $(grep -c FEHLER "$L/alle.txt")" > "$L/fertig.txt"; date >> "$L/fertig.txt"
