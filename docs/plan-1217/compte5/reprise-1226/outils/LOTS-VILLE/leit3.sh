#!/bin/bash
# après la série de la page : construction de l'app du train, dix bancs, puis la part 3/3 de tout le code ; les essais qui construisent l'app se jouent seuls, à la fin
S=/tmp/claude-0/s/508676063371/scratchpad; O=/tmp/claude-0/-home-user-josan-app/132c3d67-7c32-5821-bc6e-d0199c392d13/tasks; export TZ=Europe/Berlin
until grep -q LEITFERTIG $O/bpxno21ea.output; do sleep 5; done
sed 's#/home/user/zug8#/home/user/zugm#g; s#dist18#dist19#g' $S/outils/bau-8.sh > $S/outils/bau-m.sh; sed 's#/home/user/zug8#/home/user/zugm#g; s#dist18#dist19#g; s#log/e8-#log/em-#; s#ess8/#ess9/#g' $S/outils/bank1-8.sh > $S/outils/bank1-m.sh
bash $S/outils/bau-m.sh dist19 || exit 1; mkdir -p $S/ess9
bash $S/outils/bank1-m.sh team orte live-stadt psa smart & bash $S/outils/bank1-m.sh dossier zahlung smart-druck wily-tausch tafel-finger & wait
echo BANKFERTIG
cd /home/user/zugm
npx vitest run --shard=3/3 --maxWorkers=3 --silent=true --reporter=json --outputFile=$S/log/l33.json > $S/log/l33.log 2>&1
node -e 'const r=require(process.argv[1]);console.log(r.testResults.length,"fichiers",r.numPassedTests,"verts",r.numFailedTests,"rouges");for(const f of r.testResults){const x=f.assertionResults.filter(a=>a.status==="failed");if(f.status!=="passed"||x.length)console.log(f.name.replace(/.*zugm./,""),f.status,x.map(a=>a.title.slice(0,80)).join(" | "),(f.message||"").slice(0,160))}' $S/log/l33.json; grep -a "exited unexp" $S/log/l33.log | head -2
echo SHARDFERTIG
