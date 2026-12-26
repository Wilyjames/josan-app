S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug
for i in 02 03 04 05 06 07; do while pgrep -f "vite build|vite.js build" >/dev/null; do sleep 5; done; TZ=Europe/Berlin npx vitest run --maxWorkers=2 --testTimeout=60000 $(cat $S/t38p-$i) > $S/t38v-$i.txt 2>&1; echo "FERTIG $i" >> $S/t38v-$i.txt; done
grep -h '^ FAIL' $S/t38v-0?.txt | sort -u | cut -c1-230
