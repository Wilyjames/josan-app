cd /home/user/josan-app; S=/tmp/claude-0/s/419036702540/scratchpad; export BANK_TMP=$S/bank8 WEITER=1 SKALA=1
mkdir -p $S/druck14; for p in unterkunft fuhrpark teamleiter; do [ -f $S/druck14/druck-$p.json ] || cp $S/druck13/druck-$p.json $S/druck14/ 2>/dev/null; done
for p in ${PROFILE:-lnb kraftstoff statistiker fuhrpark unterkunft teamleiter master material}; do for t in 1 2 3 4 5; do
 timeout 2400 node scripts/zwilling-loest-1224/druecken.mjs $S/karte-prod.tsv $PWD/${DD:-dist-neu} $S/druck14 $p > $S/druck14-$p-$t.log 2>&1 </dev/null; c=$?; echo "$p $t exit $c $(grep -c '^GUT' $S/druck14-$p-$t.log) $(date +%H:%M)" >> $S/druck14.stand; [ $c = 0 ] && break; done; done
