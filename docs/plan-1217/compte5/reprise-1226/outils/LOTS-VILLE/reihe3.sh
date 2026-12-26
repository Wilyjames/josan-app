#!/bin/bash
# reihe3.sh <arbre> <part 3> : la part 3/3 de tout le code en tranches (tri sha1 comme vitest), pour voir l'avancement ; usage : reihe3.sh /home/user/zug8 3
S=/tmp/claude-0/s/508676063371/scratchpad; cd $1; export TZ=Europe/Berlin; mkdir -p $S/log/r3; rm -f $S/log/r3/*.json
for i in $(seq 0 20); do k=$(( ($2-1)*20 + i )); npx vitest run --shard=$k/60 --maxWorkers=3 --silent=true --reporter=json --outputFile=$S/log/r3/$k.json > $S/log/r3/$k.log 2>&1
node -e 'const r=require(process.argv[1]);console.log(process.argv[2],r.testResults.length,"fichiers",r.numPassedTests,"verts",r.numFailedTests,"rouges");for(const f of r.testResults){const x=f.assertionResults.filter(a=>a.status==="failed");if(f.status!=="passed"||x.length)console.log(f.name.replace(/.*zug[^/]*./,""),f.status,x.map(a=>a.title.slice(0,80)).join(" | "),(f.message||"").slice(0,160))}' $S/log/r3/$k.json $k || echo "tranche $k sans résultat"; grep -a "exited unexp" $S/log/r3/$k.log | head -1; done; echo TEIL3FERTIG
