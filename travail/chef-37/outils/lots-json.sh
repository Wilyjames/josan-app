#!/bin/bash
# usage : lots-json.sh <worktree> <liste> <prefixe> [taille]
W="$1"; L="$2"; P="$3"; N="${4:-300}"; S="$HOME/runs"
cd "$W" || exit 1
rm -f "${S:?}/${P:?}"-lot-*
split -l "$N" -d -a 3 "$L" "$S/$P-lot-"
for f in "$S/$P"-lot-[0-9][0-9][0-9]; do
  timeout 2400 env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY bash ~/piege/lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat "$f") --maxWorkers=3 --reporter=json --outputFile="$f.json" > "$f.log" 2>&1
  echo "$(basename "$f") rc=$? $(grep 'tentatives' "$f.log")"
done
python3 -I - "$L" "$S" "$P" <<'PY'
import json,glob,sys,os
liste,S,P=sys.argv[1:4]; prevus=set(open(liste).read().split())
joues={}; 
for j in sorted(glob.glob(f"{S}/{P}-lot-*.json")):
    try: d=json.load(open(j))
    except Exception: continue
    for r in d.get("testResults",[]):
        n=os.path.relpath(r["name"],os.getcwd()) if os.path.isabs(r["name"]) else r["name"]
        joues[n]=r.get("status")
print("prévus",len(prevus),"joués",len(set(joues)&prevus),"rouges",sorted(k for k,v in joues.items() if v!="passed"))
print("non joués",sorted(prevus-set(joues))[:50])
PY
