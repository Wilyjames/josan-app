#!/bin/bash
# bau.sh <dist18|dist17>
S=/tmp/claude-0/s/508676063371/scratchpad; cd /home/user/zug8; export BANK_TMP=$S/bank NODE_OPTIONS=--max-old-space-size=8192; rm -rf $S/bank/dist18.x; [ "$1" = dist18 ] && rm -rf $S/bank/dist18; [ "$1" = dist17 ] && rm -rf $S/bank/dist17
node -e 'import("./scripts/planspiel-abnahme-1222/bank.mjs").then(async b=>{b.appBauen({dist:process.argv[1],neu:true});const d=await b.weltHolen();await d.close();console.log("FERTIG")})' $S/bank/$1 > $S/log/$1.log 2>&1; r=$?; echo "bau $1 rc $r $(git rev-parse --short HEAD)"; exit $r
