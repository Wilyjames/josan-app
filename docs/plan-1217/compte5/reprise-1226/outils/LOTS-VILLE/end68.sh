#!/bin/bash
S=/tmp/claude-0/s/508676063371/scratchpad; O=/tmp/claude-0/-home-user-josan-app/132c3d67-7c32-5821-bc6e-d0199c392d13/tasks; export TZ=Europe/Berlin BANK_TMP=$S/bank
until grep -q B2FERTIG $O/b777j1b2x.output && grep -q P68FERTIG $O/bli59hj0i.output; do sleep 5; done
bash $S/outils/bau-8.sh dist18 || exit 1
cd /home/user/zug8
z(){ timeout 900 node scripts/planspiel-direkt-1223/ziel-nachweise-1226.mjs --karte $S/karte-ruhe.tsv --dist $S/bank/dist18 --profil $1 --breite $2 --bilder $S/ess8/drei-$1-$2 > $S/log/drei-$1-$2.log 2>&1; echo "drei $1 $2 rc $?"; }
{ z chefin 1440; z einsatzleiter 1440; } & { z chefin 390; z einsatzleiter 390; } & wait
echo DREIFERTIG
bash $S/outils/bank1-8.sh team orte live-stadt psa smart & bash $S/outils/bank1-8.sh dossier zahlung smart-druck wily-tausch tafel-finger & wait
npx vitest run --maxWorkers=3 --silent=true --reporter=dot src/modules/zwillingNacht src/modules/zwillingFolgen src/modules/planspielFassung src/modules/einsatzsteuerung src/modules/zielPlan1224 src/lib/vernetzung > $S/log/v8.log 2>&1; grep -ahE "^ +(Tests|Test Files|Errors)|^ FAIL" $S/log/v8.log | sort -u | cut -c1-230
echo ENDFERTIG
