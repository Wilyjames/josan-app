#!/bin/bash
# attend la fin de reihe.sh, arrête les bancs de ganz.sh, rebâtit l'app, lance vitest puis les bancs
S=/tmp/claude-0/s/414782769455/scratchpad; until grep -q "reihe rc" $S/log/ganz.log; do sleep 2; done
for G in $(pgrep -f "outils/ganz.sh s65"); do kill $G; done; sleep 1; pkill -f "zwilling-loest-1224/team.mjs"
rm -rf /tmp/claude-0/s/414782769455/scratchpad/ap/s65/bilder
bash $S/outils/bau.sh dist16 > $S/log/bau.log 2>&1; tail -1 $S/log/bau.log
export BANK_TMP=$S/bank; L=$S/log; cd /home/user/zugk; D="--karte $S/karte-ruhe.tsv --dist $S/bank/dist16"
for x in team dossier orte zahlung live-stadt smart-druck wily-tausch tafel-finger; do timeout 900 node scripts/zwilling-loest-1224/$x.mjs $D --bilder $S/ess1/$x > $L/$x.log 2>&1; echo "$x $?"; done
timeout 900 node scripts/zwilling-loest-1224/psa.mjs --drole verwaltung $D > $L/psa.log 2>&1; echo "psa $?"; node scripts/zwilling-loest-1224/smart-tafel.mjs --probe ja $D --bilder $S/ess1/smart > $L/smart.log 2>&1; echo "smart $?"
timeout 1200 node scripts/dossier-1225/zehn.mjs --dist $S/bank/dist16 --karte $S/karte-ruhe.tsv --aus $S/ess1/zehn --nur 1,2,7,8 > $L/zehn.log 2>&1; grep -E "^[0-9]+\.|ROT" $L/zehn.log | cut -c1-260
npx vitest run --maxWorkers=3 --silent=true --reporter=dot src/modules/planspielFassung src/lib/zwilling src/modules/planspiel1215/host src/modules/planspiel1215/lesen src/components/loesen src/modules/wilyPlattform1224 src/modules/zwillingFolgen src/modules/v2/quellen src/modules/bestaetigung src/modules/zwillingNeu src/modules/zwillingRegler src/modules/zwillingNacht src/modules/einsatzsteuerung src/modules/smart src/data > $L/vitest.log 2>&1; echo "vitest $?"; tail -8 $L/vitest.log
echo ALLESFERTIG
