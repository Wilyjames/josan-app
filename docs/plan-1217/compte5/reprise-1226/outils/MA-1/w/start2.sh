# start.sh <port> <dist> [an]
S=/tmp/claude-0/s/181550115543/scratchpad; export BANK_TMP=$S/bank TZ=Europe/Berlin; cd $S/neu
[ -f $S/pid-$1 ] && { kill $(cat $S/pid-$1) 2>/dev/null; sleep 1; kill -9 $(cat $S/pid-$1) 2>/dev/null; sleep 1; }
nohup node scripts/ma-arbeit-1223/offen.mjs --karte $K --dist $2 --port $1 ${3:+--an $3} > $S/offen-$1.log 2>&1 & echo $! > $S/pid-$1
for i in $(seq 50); do grep -qE "^offen|^Node.js" $S/offen-$1.log && break; sleep 1; done; tail -3 $S/offen-$1.log
