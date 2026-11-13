#!/bin/bash
# usage : jouer.sh <arbre> <banc>... — retire TOUJOURS les bancs navigateur (nav.mjs, imports suivis) avant de jouer.
A="$1"; shift; cd "$A" || exit 9
T=$(mktemp); printf "%s\n" "$@" | sort -u > "$T"
N=$(mktemp); node $HOME/bus/travail/M2.a2-partiels/nav.mjs "$T" > "$N"; grep -h "stamm-oeffnen-browser" "$T" >> "$N"
if [ -s "$N" ]; then echo "NAVIGATEUR retirés (pour nav37) :"; sed 's/^/  /' "$N"; fi
R=$(grep -vxFf "$N" "$T"); rm -f "$T" "$N"
[ -z "$R" ] && { echo "rien à jouer"; exit 0; }
env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash $HOME/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run $R
