#!/usr/bin/env bash
# essais.sh <liste de fichiers> <dossier de sortie> [parts=2] — vitest en parts indépendantes, un ouvrier chacune, puis un résumé (verts, rouges, messages).
cd "${RACINE:-/home/user/josan-app}"; L=$1; O=$2; N=${3:-2}; mkdir -p "$O"; rm -f "$O"/*
grep -v '^\s*$' "$L" | while read -r f; do [ -f "$f" ] && echo "$f"; done | sort -u > "$O/liste"
split -n r/$N -d "$O/liste" "$O/teil-"
for p in "$O"/teil-*; do t=$(basename "$p"); ( nice -n 5 npx vitest run $(cat "$p") --maxWorkers=1 --reporter=dot --reporter=json --outputFile.json="$O/$t.json" >"$O/$t.log" 2>&1; echo "$t : $?" >>"$O/fin.txt" ) & done; wait
node -e '
const fs=require("fs"),O=process.argv[1];let ok=0,n=0,rot=[];for(const t of fs.readdirSync(O).filter(f=>/^teil-\d+$/.test(f))){const p=O+"/"+t+".json";if(!fs.existsSync(p)){console.log("pas de rapport "+t);continue}const j=JSON.parse(fs.readFileSync(p,"utf8"));for(const f of j.testResults){n+=f.assertionResults.length;const s=f.assertionResults.filter(a=>a.status==="failed");if(f.status==="failed"||s.length)rot.push([f.name.replace(process.cwd()+"/",""),s.map(a=>a.title+" :: "+(a.failureMessages[0]||"").slice(0,700)),(f.message||"").slice(0,400)]);else ok++}}
console.log("fichiers verts",ok,"rouges",rot.length,"· essais",n);for(const r of rot){console.log("\n### "+r[0]);if(!r[1].length)console.log(r[2]);for(const m of r[1])console.log(" - "+m)}' "$O" > "$O/ergebnis.txt"; cat "$O/ergebnis.txt"
