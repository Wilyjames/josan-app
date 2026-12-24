#!/bin/bash
# serie.sh dossier nom workers chemins...
cd "$1"; N=$2; W=$3; shift 3; export TZ=Europe/Berlin
npx vitest run --maxWorkers=$W --testTimeout=90000 --hookTimeout=180000 "$@" --reporter=json --outputFile.json=../$N.json > ../$N.log 2>&1
node -e 'const j=require("'$PWD'/../'$N'.json");console.log("'$N'",j.numTotalTests,"verts",j.numPassedTests,"rouges",j.numFailedTests,"fichiers",j.testResults.length);for(const f of j.testResults){if(f.status=="failed"&&!f.assertionResults.some(t=>t.status=="failed"))console.log("FICHIER",f.name.split("scratchpad/")[1],(f.message||"").slice(0,200));for(const t of f.assertionResults)if(t.status=="failed")console.log("x",f.name.split("scratchpad/")[1],"|",t.title.slice(0,110),"|",(t.failureMessages[0]||"").replace(/\n/g," ").slice(0,220))}'
tail -3 ../$N.log | cut -c1-300
