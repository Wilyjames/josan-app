#!/bin/bash
cd /tmp/claude-0/s/596263428233/scratchpad/wt-srv; [ -n "$ZIEL" ] && git -c gc.auto=0 checkout -q --detach $ZIEL; export TZ=Europe/Berlin; H=$(git rev-parse HEAD)
lauf(){ cp ../zz-z5.test.js src/modules/lohn/__tests__/; HART=1 N=${N:-200} SEED=${SEED:-77} P7_CLES=$PWD/../$2 VAD_OUT=$PWD/../mois-$1.json npx vitest run --maxWorkers=1 --testTimeout=1700000 src/modules/lohn/__tests__/zz-z5.test.js > ../mois-$1.log 2>&1; tail -5 ../mois-$1.log | cut -c1-200; rm -f src/modules/lohn/__tests__/zz-z5.test.js; }
git -c gc.auto=0 checkout -q --detach ${BASE:-adf43bbb2b4} && lauf prod cles-prod.tsv
git -c gc.auto=0 checkout -q --detach $H && lauf aus cles-prod.tsv && lauf an cles-lot1.tsv
cd ..; node -e '
const r=k=>JSON.parse(require("fs").readFileSync("mois-"+k+".json"));const P=r("prod"),A=r("aus"),B=r("an");
for(const [n,X] of [["aus",A],["an",B]]){let d=0;const m=[];P.summen.forEach((s,i)=>{if(JSON.stringify(s)!==JSON.stringify(X.summen[i])){d++;m.push(i)}});console.log(n,"mois",P.summen.length,X.summen.length,"différents de la production",d,m.slice(0,8))}
console.log(JSON.stringify([P.zahl,A.zahl,B.zahl]),"faux",P.falsch.length,A.falsch.length,B.falsch.length,JSON.stringify([P.fehler,A.fehler,B.fehler]))'
