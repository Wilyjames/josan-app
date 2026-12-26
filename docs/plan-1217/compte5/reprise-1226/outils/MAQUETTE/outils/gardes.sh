#!/usr/bin/env bash
# Les gardes de la maison qui relisent src/, en deux parts, deux ouvriers en tout. Usage : gardes.sh <dossier de sortie>
cd /home/user/josan-app; S=/tmp/claude-0/s/752535486673/scratchpad; O=${1:-$S/gardes/lauf}; mkdir -p "$O"
for t in 00 01; do ( nice -n 5 npx vitest run $(cat $S/gardes/teil-$t) --maxWorkers=1 --reporter=json --outputFile="$O/$t.json" >"$O/$t.log" 2>&1; echo "part $t : $?" >>"$O/fin.txt" ) & done; wait
node -e '
const fs=require("fs"),O=process.argv[1];let ok=0,rot=[];for(const t of ["00","01"]){const p=O+"/"+t+".json";if(!fs.existsSync(p)){console.log("pas de rapport "+t);continue}const j=JSON.parse(fs.readFileSync(p,"utf8"));for(const f of j.testResults){const schlecht=f.assertionResults.filter(a=>a.status==="failed");if(f.status==="failed"||schlecht.length)rot.push([f.name.replace("/home/user/josan-app/",""),schlecht.map(a=>a.title+" :: "+(a.failureMessages[0]||"").slice(0,900)),(f.message||"").slice(0,300)]);else ok++}}
console.log("fichiers verts",ok,"rouges",rot.length);for(const r of rot){console.log("\n### "+r[0]);if(!r[1].length)console.log(r[2]);for(const m of r[1])console.log(" - "+m)}' "$O" > "$O/ergebnis.txt"; cat "$O/ergebnis.txt"
