#!/usr/bin/env bash
# usage: jouer.sh <liste> <etiquette>   (cwd = arbre à jouer)
S=${S:?mettre S=ton scratchpad}; LST=$1; E=$2; O=$S/out/$E
rm -rf "${O:?}"; mkdir -p "$O"; grep -v '^\s*$' "$LST" > "$O/liste.txt"
PIEGE_LOG=$O/piege.log env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY \
  bash $S/outils/lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat "$O/liste.txt") --maxWorkers=${MW:-3} --reporter=json --outputFile="$O/res.json" > "$O/stdout.log" 2> "$O/stderr.log"
echo "rc=$?" > "$O/rc"; grep -h "tentatives sortantes" "$O/stdout.log" | tail -1
