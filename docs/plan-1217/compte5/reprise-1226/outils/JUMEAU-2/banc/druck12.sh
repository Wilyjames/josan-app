S=/tmp/claude-0/s/419036702540/scratchpad; cd /home/user/josan-app
BANK_TMP=$S/bank8 timeout 900 node scripts/zwilling-loest-1224/druecken.mjs $S/karte-prod.tsv $PWD/dist-neu $S/druck12 lohn nachricht,zusage > $S/druck12-lohn.log 2>&1
BANK_TMP=$S/bank8 timeout 900 node scripts/zwilling-loest-1224/druecken.mjs $S/karte-prod.tsv $PWD/dist-neu $S/druck12 teamleiter zusage,ja,abweichung > $S/druck12-teamleiter.log 2>&1
for p in statistiker master projektmanager einsatzleiter; do BANK_TMP=$S/bank8 timeout 2400 node scripts/zwilling-loest-1224/druecken.mjs $S/karte-prod.tsv $PWD/dist-neu $S/druck12 $p > $S/druck12-$p.log 2>&1; done
