#!/bin/bash
# reihe.sh <html> <ausgabe-ordner> <zugleich> <nr …>   : die genannten Proben, n zugleich ; jede mit eigenem Protokoll ; „fertig“ am Ende
S=/tmp/claude-0/s/431028195639/scratchpad; H="$1"; A="$2"; N="$3"; shift 3; mkdir -p "$A/bilder"; rm -f "$A/fertig"; cd $S/final || exit 1; export PS_BILDER="$A/bilder"
for n in "$@"; do ls abnahme/test-$n*.mjs | grep -v 'vor-' | head -1; done | xargs -P "$N" -I{} sh -c 'timeout 540 node {} "$0" > "$1/$(basename {} .mjs).log" 2>&1' "$H" "$A"
date '+%H:%M:%S' > "$A/fertig"
