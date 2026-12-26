# essais-lauf.sh <préfixe> <arbre> <parts…> : une part à la fois ; dès qu'une construction commence, la part s'arrête, attend et recommence
S=/tmp/claude-0/s/982755148180/scratchpad; P=$1; cd $2 || exit 1; shift 2
bau() { pgrep -f "vite build|vite.js build" >/dev/null || { tail -1 $S/prod/lots/band.txt | grep -q ' : .*files changed' && [ $(( $(date +%s) - $(stat -c %Y $S/prod/lots/band.txt) )) -lt 60 ]; }; }
for i in "$@"; do while :; do
  while bau; do sleep 4; done
  TZ=Europe/Berlin setsid npx vitest run --maxWorkers=${MW:-2} --testTimeout=60000 $(cat $S/${P}p-$i) > $S/${P}v-$i.txt 2>&1 & K=$!
  H=0; while kill -0 $K 2>/dev/null; do bau && { kill -TERM -- -$K 2>/dev/null; sleep 2; kill -KILL -- -$K 2>/dev/null; H=1; break; }; sleep 2; done
  wait $K 2>/dev/null; [ $H = 0 ] && { echo "FERTIG $i" >> $S/${P}v-$i.txt; break; }
done; done
grep -h '^ FAIL' $S/${P}v-0?.txt | sort -u | cut -c1-230
