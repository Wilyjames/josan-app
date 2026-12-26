#!/bin/bash
# listen.sh <arbre> : refait toutes les listes calculées, montre ce qui a changé
cd $1 || exit 1
for c in scripts/zwilling-fichen-index.mjs scripts/messung-schalter-manifest.mjs scripts/smart-assistent-1223/komplemente.mjs scripts/planspiel-direkt-1223/lese-rufe.mjs scripts/wily-1224/umbenennen.mjs scripts/pupitre-1217/bauen.mjs; do o=$(timeout 110 node $c 2>&1); r=$?; echo "$c $r $(echo "$o" | tail -1 | cut -c1-160)"; done
for c in $(ls scripts/lohn-server-buendel-1224.mjs scripts/*/lohn-server-buendel*.mjs scripts/referenzen-20/referenzen.mjs 2>/dev/null | sort -u); do o=$(timeout 110 node $c 2>&1); echo "$c $? $(echo "$o" | tail -1 | cut -c1-160)"; done
for c in $(ls scripts/c2-vitesse/css-kritisch*.mjs 2>/dev/null); do o=$(timeout 110 node $c --pruefen 2>&1); echo "$c $? $(echo "$o" | tail -1 | cut -c1-160)"; done
git status --short | grep -v '^??' | cut -c1-140
