S=/tmp/claude-0/s/414782769455/scratchpad; cd /home/user/qma; export BANK_TMP=$S/bank
nice -n 10 node -e 'import("./scripts/planspiel-abnahme-1222/bank.mjs").then(async b=>{b.appBauen({dist:process.argv[1],neu:true});const d=await b.weltHolen();await d.close();console.log("FERTIG")})' $S/bank/dist3 > $S/ess1/bau3.log 2>&1; echo "bau3 rc $?" >> $S/ess1/stand.txt
until grep -q ENDE $S/ess1/stand.txt; do sleep 5; done
sed -i 's#bank/dist2#bank/dist3#' $S/ess1/l.sh
printf '%s\n' "bisherige3 bisherige.mjs --bilder $S/ess1/bilder" "qm3 qm-leitwerk.mjs" "qmgesten3 qm-gesten.mjs" "qmbogen3 qm-gesten.mjs --bogen zu" | xargs -P 2 -L 1 $S/ess1/l.sh; echo ENDE3 >> $S/ess1/stand.txt
