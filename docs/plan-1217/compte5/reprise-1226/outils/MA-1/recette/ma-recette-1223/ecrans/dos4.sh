# dos4.sh <name> <port> <cles> [dist]
SP=/tmp/claude-0/s/053264261257/scratchpad; cd $SP/wt-prod9; mkdir -p $SP/of-$1; rm -f $SP/offen-p$2.log; BANK_TMP=$SP/bank-prod9 nohup node scripts/ma-recette-1223/offen.mjs --karte $SP/cles-$3.tsv --dist $SP/bank-$1/dist --aus $SP/of-$1 --port $2 > $SP/offen-p$2.log 2>&1 & 
for i in $(seq 100); do grep -q ^offen $SP/offen-p$2.log 2>/dev/null && break; sleep 2; done; tail -1 $SP/offen-p$2.log
