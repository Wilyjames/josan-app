#!/bin/bash
# reihe2.sh <html> <ordner> <zugleich> <nr …> : jede Probe in zwei kurzen Läufen (1440 und 390), n zugleich ; „fertig“ am Ende
S=/tmp/claude-0/s/982755148180/scratchpad; H="$1"; A="$2"; N="$3"; shift 3; mkdir -p "$A/bilder"; rm -f "$A/fertig"; cd $S/final || exit 1; export PS_BILDER="$A/bilder"
for n in "$@"; do f=$(ls abnahme/test-$n*.mjs | grep -v 'vor-' | head -1); echo "$f 1440"; echo "$f 390"; done | xargs -P "$N" -L1 sh -c 'PS_NUR=$3 timeout 560 node "$2" "$0" > "$1/$(basename "$2" .mjs).$3.log" 2>&1' "$H" "$A"
date '+%H:%M:%S' > "$A/fertig"
