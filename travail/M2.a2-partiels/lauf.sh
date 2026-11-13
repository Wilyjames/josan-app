#!/bin/bash
# $1 = arbre, $2 = sortie
cd "$1" && env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY $HOME/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat $HOME/out/jouer.txt) --maxWorkers=4 --reporter=json --outputFile=$2.json > $2.log 2>&1; echo "EXIT $?" >> $2.log
