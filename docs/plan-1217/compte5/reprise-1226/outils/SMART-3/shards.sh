# scheiben.sh <von> <bis> : je Scheibe ein JSON, fertige werden übersprungen
S=/tmp/claude-0/s/941201548191/scratchpad; cd /home/user/app; mkdir -p $S/sch; export NODE_OPTIONS=--max-old-space-size=4096
for i in $(seq $1 $2); do [ -s $S/sch/$i.json ] && continue; npx vitest run --shard=$i/24 --maxWorkers=4 --no-color --reporter=json --outputFile=$S/sch/$i.json > $S/sch/$i.log 2>&1; echo "$i $? $(date +%T)" >> $S/sch/stand.txt; done
