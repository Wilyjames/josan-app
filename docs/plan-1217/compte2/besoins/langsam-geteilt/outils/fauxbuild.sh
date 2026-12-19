#!/bin/bash
# build factice : toutes les VITE_SUPABASE_* = https://faux.supabase.co ; $1 = racine de l'arbre ; $2 = outDir ; $3 = graphe (optionnel)
cd "$1" || exit 1
for v in $(env | cut -d= -f1 | grep '^VITE_SUPABASE_'); do export $v=https://faux.supabase.co; done
for v in URL ANON_KEY KEY URL_PRODUKTION KEY_PRODUKTION URL_STAGING KEY_STAGING; do export VITE_SUPABASE_$v=https://faux.supabase.co; done
if [ -n "$3" ]; then sed "s#/home/user/josan-app#$1#g" $(dirname $0)/graph2.config.mjs > "$1/.graph.config.mjs"; GRAPH_OUT="$3" npx vite build --config "$1/.graph.config.mjs" --outDir "$2" --emptyOutDir > "$2.log" 2>&1; rc=$?; rm -f "$1/.graph.config.mjs"; else npx vite build --outDir "$2" --emptyOutDir > "$2.log" 2>&1; rc=$?; fi
echo "build rc=$rc"
n=$(find "$2" -type f | wc -l); echo "assets=$n"
grep -rlE "[a-z0-9]{20}\.supabase\.co" "$2" | head -3; echo "hotes_reels=$(grep -rlE '[a-z0-9]{20}\.supabase\.co' "$2" | wc -l)"
