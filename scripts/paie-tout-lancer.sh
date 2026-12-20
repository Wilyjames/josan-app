#!/usr/bin/env bash
# C3 K-PAIE-TOUT (20.12.2026) : lance UN fichier de banc en MODE TOUT PERMIS (décision du Chef via COORD3), 1 worker, un fuseau,
# timeout 900 s, sortie JSON gardée par scripts/paie-exec-lire.mjs (noms masqués, aucun message d'erreur imprimé).
#   scripts/paie-tout-lancer.sh <fichier> <UTC|Europe/Berlin> <dossier de sortie>
# Imprime : la ligne « fichier TAB fuseau TAB verts/total TAB rouges masqués », puis « JOURNAL <n refus> <art:compte,…> ».
# Prod, staging, Supabase : jamais (garde réseau de la wache + setup-netzsperre). Outil de banc : ne part jamais en prod.
set -u
f="$1"; tz="$2"; out="$3"; mkdir -p "$out"
tag="$(echo "$f" | tr '/' '_')__$(echo "$tz" | tr '/' '_')"
export PAIE_GARDE_JOURNAL="$out/$tag.journal.jsonl"; : > "$PAIE_GARDE_JOURNAL"
rm -f "$out/$tag.json"
PAIE_ECHT=1 PAIE_EXEC_1220=1 PAIE_TOUT_1220=1 TZ="$tz" timeout -k 10 900 \
  node --import ./scripts/bank-wache-paie-exec.mjs node_modules/.bin/vitest run "$f" --maxWorkers=1 \
  --reporter=json --outputFile="$out/$tag.json" > "$out/$tag.log" 2>&1
rc=$?
ligne="$(node scripts/paie-exec-lire.mjs "$out/$tag.json" "$f" "$tz")"
[ $rc -eq 124 ] || [ $rc -eq 137 ] && ligne="$ligne | TIMEOUT-900s"
echo "$ligne"
node -e 'const fs=require("fs");const l=fs.readFileSync(process.argv[1],"utf8").split("\n").filter(Boolean).map(x=>{try{return JSON.parse(x).art}catch{return "?"}});const c={};for(const a of l)c[a]=(c[a]||0)+1;console.log("JOURNAL\t"+l.length+"\t"+Object.entries(c).map(([k,v])=>k+":"+v).join(","))' "$PAIE_GARDE_JOURNAL"
