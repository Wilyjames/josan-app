S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug; rm -f $S/t37p-* $S/t37v-*; split -n l/8 -d $S/t37.txt $S/t37p-
for i in 00 01 02 03 04 05 06 07; do TZ=Europe/Berlin npx vitest run --maxWorkers=2 --testTimeout=60000 $(cat $S/t37p-$i) > $S/t37v-$i.txt 2>&1; echo "FERTIG $i" >> $S/t37v-$i.txt; done
grep -h '^ FAIL' $S/t37v-0?.txt | sort -u | cut -c1-230
