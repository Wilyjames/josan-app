#!/bin/bash
# plein.sh <etiquette> <instant> : suite entière en 6 tranches à l'horloge déplacée (TZ du conteneur = Europe/Berlin)
S=${SCRATCH:?}
cd /home/user/josan-app; E=$1; export BANC_HORLOGE=$2; mkdir -p $S/plein/$E
for i in 1 2 3 4 5 6; do
  [ -s $S/plein/$E/t$i.json ] && continue
  d=$(date +%s)
  node node_modules/vitest/vitest.mjs run --config src/__tests__/sante-prod/horloge/vitest.horloge.config.mjs src/__tests__ src/lib src/components src/modules --shard=$i/6 --maxWorkers=4 --reporter=json --outputFile=$S/plein/$E/t$i.json > $S/plein/$E/t$i.log 2>&1
  echo "$E tranche $i code=$? $(( $(date +%s) - d )) s" >> $S/plein/journal.txt
done
echo "$E FINI" >> $S/plein/journal.txt
