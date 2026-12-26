#!/bin/bash
# listen2.sh <arbre> : les relevés des gestes suivent les lignes (LOTS-RESTES, 25.12.), puis les listes
cd $1 || exit 1
for c in "scripts/ablaeufe-1216/zeilen-nachziehen.mjs --schreiben" scripts/ablaeufe-1216/rassembler.mjs scripts/adapt-jumeau-1216/entsprechung.mjs scripts/c2-maxalter/maxalter.mjs scripts/planspiel-1218/katalog1217-bauen.mjs; do o=$(timeout 200 node $c 2>&1); echo "$c $? $(echo "$o" | tail -1 | cut -c1-160)"; done
