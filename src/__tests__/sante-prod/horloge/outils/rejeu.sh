#!/bin/bash
# rejeu.sh <etiquette> <instant ISO|reel> <TZ> <fichiers...>  → $S/out/<etiquette>.json ; imprime code nu + rouges
S=${SCRATCH:?}
mkdir -p $S/out; E=$1; I=$2; Z=$3; shift 3
if [ "$I" = reel ]; then unset BANC_HORLOGE; else export BANC_HORLOGE=$I; fi
TZ=$Z node node_modules/vitest/vitest.mjs run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs "$@" --maxWorkers=4 --reporter=json --outputFile=$S/out/$E.json >$S/out/$E.log 2>&1
c=$?
node -e 'const r=require(process.argv[1]);const fl=r.testResults.filter(f=>f.status!=="passed");console.log(process.argv[2],"code="+process.argv[3],"fichiers="+r.numTotalTestSuites+"/"+r.testResults.length,"tests="+r.numTotalTests,"verts="+r.numPassedTests,"rouges="+r.numFailedTests,"fichiersRouges="+fl.length);for(const f of fl){console.log("  ROUGE",f.name.replace(process.cwd()+"/",""));for(const a of f.assertionResults)if(a.status==="failed")console.log("     -",a.title.slice(0,110))}' $S/out/$E.json $E $c 2>/dev/null || echo "$E code=$c (pas de json)"
