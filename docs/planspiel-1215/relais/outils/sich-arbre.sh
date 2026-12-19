#!/bin/bash
# banc sécurité sur un arbre et un fuseau. Usage : sich-arbre.sh <arbre> <fuseau> <nom> → $S/sich-<nom>-<fuseau>.log
S=/tmp/claude-0/s/467241824141/scratchpad; W=$1; tz=$2; nom=$3; tzn=${tz//\//-}; out=$S/sich-$nom-$tzn.log
cd "$W" || exit 2
echo "arbre: $W HEAD $(git rev-parse --short=10 HEAD) $tz $(date -u +%H:%M:%S)" > $out
TZ=$tz timeout 3600 npx vitest run src/modules/planspiel1215/host/__tests__/planspiel-1215-sicherheit.test.js --maxWorkers=1 --testTimeout=3600000 > $S/sich-$nom-$tzn.full.log 2>&1; rc=$?
echo "rc=$rc" >> $out
grep -E 'failed|skipped|:: *$|Tests |Duration' $S/sich-$nom-$tzn.full.log >> $out
echo "FIN $(date -u +%H:%M:%S)" >> $out
