#!/bin/bash
# usage: lots-gen.sh <dossier des lots> <worktree>
D=$1; W=$2; S=$(dirname "$0")
cd "$W"
for l in "$D"/lot-??; do
  n=$(basename "$l")
  [ -f "$D/$n.json" ] && continue
  echo "== $n $(date -u +%H:%MZ) $(wc -l < "$l")" >> "$D/lots.log"
  env -u CHROME_PATH -u CHROME_BIN -u PUPPETEER_EXECUTABLE_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin \
    "$S/piege/lanceur-sur.sh" node node_modules/vitest/vitest.mjs run --reporter=json --outputFile="$D/$n.json.tmp" --maxWorkers=4 $(cat "$l") > "$D/$n.out" 2>&1
  grep -E "tentatives sortantes" "$D/$n.out" | tail -1 >> "$D/lots.log"
  [ -f "$D/$n.json.tmp" ] && mv "$D/$n.json.tmp" "$D/$n.json"
done
echo "FIN $(date -u +%H:%MZ)" >> "$D/lots.log"
