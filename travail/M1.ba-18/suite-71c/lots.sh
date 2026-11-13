#!/bin/bash
# lots.sh <worktree> <liste> <prefixe> [taille] — d'après travail/chef-37/outils/lots-json.sh
W="$1"; L="$2"; P="$3"; N="${4:-300}"; S="$(dirname "$0")/runs"; PG="$(dirname "$0")/piege/lanceur-sur.sh"
cd "$W" || exit 1
rm -rf "${W:?}/dist"
rm -f "${S:?}/${P:?}"-lot-*
split -l "$N" -d -a 3 "$L" "$S/$P-lot-"
for f in "$S/$P"-lot-[0-9][0-9][0-9]; do
  timeout 2400 env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash "$PG" node node_modules/vitest/vitest.mjs run $(cat "$f") --maxWorkers=3 --reporter=json --outputFile="$f.json" > "$f.log" 2>&1
  echo "$(date -u +%H:%MZ) $(basename "$f") rc=$? $(grep 'tentatives' "$f.log")"
done
rm -rf "${W:?}/dist"
echo FIN
