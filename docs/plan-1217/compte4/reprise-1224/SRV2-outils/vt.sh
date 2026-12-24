#!/bin/bash
# vt.sh <nom> <fichiers…> : rapport json + résumé
S=/tmp/claude-0/s/164626789403/scratchpad; N=$1; shift; cd ${ARBRE:-/home/user/josan-app}
TZ=${TZ:-UTC} npx vitest run --config $S/vt.config.mjs --maxWorkers=${W:-4} --testTimeout=120000 --hookTimeout=300000 --reporter=json --outputFile=$S/$N.json "$@" > $S/$N.log 2>&1
python3 $S/rouge.py $S/$N.json 500 || tail -30 $S/$N.log
