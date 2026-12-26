SP=/tmp/claude-0/s/053264261257/scratchpad; cd $SP/wt-neu; mkdir -p $SP/of-vor2; BANK_TMP=$SP/bank-neu nohup node scripts/ma-recette-1223/offen.mjs --karte $SP/cles-$3.tsv --dist $SP/$1/dist --aus $SP/of-vor2 --port $2 > $SP/offen-p$2.log 2>&1 & 
for i in $(seq 100); do grep -q ^offen $SP/offen-p$2.log 2>/dev/null && break; sleep 2; done; tail -1 $SP/offen-p$2.log
