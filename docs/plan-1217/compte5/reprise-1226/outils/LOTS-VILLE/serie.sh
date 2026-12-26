#!/bin/bash
# serie.sh <rNN> : die ganze Reihe auf dist16
S=/tmp/claude-0/s/414782769455/scratchpad; export BANK_TMP=$S/bank; L=$S/log; R=$S/ap/$1
cd /home/user/busp; H=$(git rev-parse HEAD); echo "page $H"
(cd /home/user/busp/docs/plan-1217/planspiel-direkt-1223/seite; PROBEN="test-06 test-28-menues test-31-blatt test-35-dingkarte test-35-haustakt test-36-liegt test-48-vier-funde test-61-ruhe-telefon test-64-gleiche-zahlen test-65-schilder test-65-ohne-funktion test-66-dossier-telefon test-71-dossier-stadt test-73-smart-stadt test-74-ursache-ruhig test-75-smart-wily test-75-dieselbe-sache test-75-einst-themen test-76-ziel-plan test-15-vollbild test-08 test-13-zeit test-22-wache test-77-zeitfilm test-90-leben test-91-leben-film test-78-fuenf-stunden test-11-machbar test-77-motoren-klar test-09-motoren test-20-kosten" JOSAN_APP=/home/user/zugk bash $S/ap/reihe-teil.sh $H $R 1440 390 > $L/reihe.log 2>&1; echo "reihe rc $?") &
(cd /home/user/zugk; D="--karte $S/karte-ruhe.tsv --dist $S/bank/dist16"; for x in dossier orte zahlung; do node scripts/zwilling-loest-1224/$x.mjs $D --bilder $S/ess1/$x > $L/$x.log 2>&1; echo "$x $?"; done; node scripts/zwilling-loest-1224/smart-tafel.mjs --probe ja $D --bilder $S/ess1/smart > $L/smart.log 2>&1; echo "smart $?"; timeout 900 node scripts/dossier-1225/zehn.mjs --dist $S/bank/dist16 --karte $S/karte-ruhe.tsv --aus $S/ess1/zehn --nur 1,2,7,8 > $L/zehn.log 2>&1; echo zehn; grep -E "^[0-9]+\.|ROT" $L/zehn.log | cut -c1-260) &
wait
: > $S/ess1/stand15.txt; $S/ess1/l15.sh v45 ruhe seite-ganz-live.mjs --profile chefin,mitarbeiter --breiten 390,1440 --farben dunkel >/dev/null 2>&1; $S/ess1/l15.sh l45 heute lohn-haus.mjs --droles chefin --breiten 1440 >/dev/null 2>&1; cat $S/ess1/stand15.txt
echo FERTIG
