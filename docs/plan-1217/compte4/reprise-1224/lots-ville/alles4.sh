#!/bin/bash
# version à livrer : construire, puis tous les bancs de la ville, deux à la fois
S=/tmp/claude-0/s/414782769455/scratchpad; E=/tmp/claude-0/s/414782769455/scratchpad/ess1; cd /home/user/qma; export BANK_TMP=$S/bank
nice -n 5 node -e 'import("./scripts/planspiel-abnahme-1222/bank.mjs").then(async b=>{b.appBauen({dist:process.argv[1],neu:true});const d=await b.weltHolen();await d.close();console.log("FERTIG")})' $S/bank/dist4 > $E/bau4.log 2>&1; r=$?; echo "bau4 rc $r" >> $E/stand4.txt; [ $r = 0 ] || { echo ENDE4 >> $E/stand4.txt; exit 1; }
printf '%s\n' "bisherige_v4 bisherige.mjs --bilder $E/bilder4" "lohn_v4 lohn-haus.mjs --droles chefin,lohn,einsatzleiter --bilder $E/bilder4" "qm_v4 qm-leitwerk.mjs" "ziel_v4 ziel-modul.mjs" "qmgesten_v4 qm-gesten.mjs" "qmbogen_v4 qm-gesten.mjs --bogen zu" "leiste_v4 leiste-zu.mjs" "josan_v4 josan-wartet.mjs" "auftrag_v4 neuer-auftrag.mjs" "ganz_v4 seite-ganz-live.mjs" | xargs -P 2 -L 1 $E/l4.sh
echo ENDE4 >> $E/stand4.txt
