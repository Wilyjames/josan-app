S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug; sleep 100; while pgrep -f "vite build|vite.js build" >/dev/null; do sleep 5; done
grep -v 'c2-garde-hotes\|garde-hotes' $S/t38.txt > $S/t38b.txt; rm -f $S/t38p-* $S/t38v-*; split -n l/8 -d $S/t38b.txt $S/t38p-
for i in 00 01 02 03 04 05 06 07; do TZ=Europe/Berlin npx vitest run --maxWorkers=2 --testTimeout=60000 $(cat $S/t38p-$i) > $S/t38v-$i.txt 2>&1; echo "FERTIG $i" >> $S/t38v-$i.txt; done
grep -h '^ FAIL' $S/t38v-0?.txt | sort -u | cut -c1-230
