S=/tmp/claude-0/s/512323973016/scratchpad; cd $S/voll; rm -f $S/ab-*; export NODE_OPTIONS=--max-old-space-size=4096
rm -f $S/abteil-*; split -n l/4 -d $S/abend.txt $S/abteil-
for i in 0 1 2 3; do npx vitest run $(cat $S/abteil-0$i) --reporter=json --outputFile=$S/ab-$i.json > $S/ab-$i.log 2>&1; done; touch $S/ab-fin
