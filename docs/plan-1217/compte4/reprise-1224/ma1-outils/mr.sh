# mr.sh <port> <dist> : banc MA-RECETTE
S=SCRATCH; cd $S/neu; export BANK_TMP=$S/bank$1 TZ=Europe/Berlin MR_BIS=${BIS-20:00}; mkdir -p $BANK_TMP
[ -f $S/pid-$1 ] && kill -9 $(cat $S/pid-$1) 2>/dev/null; sleep 1
nohup node scripts/ma-recette-1223/offen.mjs --karte ${K:-$S/w/kp.tsv} --dist $2 --aus $S/of --port $1 ${3:+--an $3} > $S/offen-$1.log 2>&1 & echo $! > $S/pid-$1
for i in $(seq 90); do grep -qE "^offen|^Node.js" $S/offen-$1.log && break; sleep 1; done; tail -1 $S/offen-$1.log
