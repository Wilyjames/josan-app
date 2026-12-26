#!/bin/bash
# ganz.sh <nom> : la série entière (reihe.sh de JUMEAU-2), puis les bancs de la ville, l'un après l'autre
S=/tmp/claude-0/s/414782769455/scratchpad; export BANK_TMP=$S/bank; L=$S/log; cd /home/user/busp
JOSAN_APP=/home/user/zugk bash docs/plan-1217/planspiel-direkt-1223/seite/abnahme/reihe.sh $(git rev-parse HEAD) $S/ap/$1 1440 390 > $L/reihe.log 2>&1; echo "reihe rc $?"
cd /home/user/zugk; D="--karte $S/karte-ruhe.tsv --dist $S/bank/dist16"
for x in team dossier orte zahlung live-stadt smart-druck wily-tausch tafel-finger; do timeout 900 node scripts/zwilling-loest-1224/$x.mjs $D --bilder $S/ess1/$x > $L/$x.log 2>&1; echo "$x $?"; done
timeout 900 node scripts/zwilling-loest-1224/psa.mjs --drole verwaltung $D > $L/psa.log 2>&1; echo "psa $?"; node scripts/zwilling-loest-1224/smart-tafel.mjs --probe ja $D --bilder $S/ess1/smart > $L/smart.log 2>&1; echo "smart $?"
timeout 1200 node scripts/dossier-1225/zehn.mjs --dist $S/bank/dist16 --karte $S/karte-ruhe.tsv --aus $S/ess1/zehn --nur 1,2,7,8 > $L/zehn.log 2>&1; grep -E "^[0-9]+\.|ROT" $L/zehn.log | cut -c1-260

npx vitest run --maxWorkers=3 --silent=true --reporter=dot src/modules/planspielFassung src/lib/zwilling src/modules/planspiel1215/host src/modules/planspiel1215/lesen src/components/loesen src/modules/wilyPlattform1224 src/modules/zwillingFolgen src/modules/v2/quellen src/modules/bestaetigung src/modules/zwillingNeu src/modules/zwillingRegler src/modules/zwillingNacht src/modules/einsatzsteuerung src/modules/smart src/data > $L/vitest.log 2>&1; echo "vitest $?"; tail -8 $L/vitest.log
echo FERTIG
