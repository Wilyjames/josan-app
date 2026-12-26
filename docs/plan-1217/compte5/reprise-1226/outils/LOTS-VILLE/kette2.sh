#!/bin/bash
S=/tmp/claude-0/s/508676063371/scratchpad; export TZ=Europe/Berlin
bash $S/outils/bau-n.sh dist16 || exit 1
bash $S/outils/bank1-n.sh team orte live-stadt psa smart & bash $S/outils/bank1-n.sh dossier zahlung smart-druck wily-tausch tafel-finger & wait
cd /home/user/zugn
A="src/modules/planspielFassung src/lib/zwilling src/modules/planspiel1215/host src/modules/planspiel1215/lesen src/components/loesen src/modules/wilyPlattform1224 src/modules/zwillingFolgen src/modules/v2/quellen src/modules/bestaetigung src/modules/zwillingNeu src/modules/zwillingRegler src/modules/zwillingNacht src/modules/einsatzsteuerung src/modules/smart src/data src/modules/diagnose src/lib/vernetzung src/__tests__/hf-ma-sicht-1129"
for i in 1 2; do npx vitest run --shard=$i/2 --maxWorkers=2 --silent=true --reporter=dot $A > $S/log/vn$i.log 2>&1 & done; wait
grep -hE "^ +(Tests|Test Files)|^ FAIL" $S/log/vn[12].log | sort -u | cut -c1-230; 
export JOSAN_APP=/home/user/zugn; echo "== rejeu page"
xargs -P 3 -L 1 $S/ap/e0/eine.sh $S/ap/e0 < $S/log/alt.txt
echo "== seul"; for i in 1 2; do $S/ap/e0/eine.sh $S/ap/e0 test-91-leben-film 1440; done
echo NACHFERTIG
