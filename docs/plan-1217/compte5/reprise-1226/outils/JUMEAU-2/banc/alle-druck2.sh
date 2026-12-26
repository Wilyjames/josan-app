cd /home/user/josan-app; S=/tmp/claude-0/s/419036702540/scratchpad; export BANK_TMP=$S/bank6
for p in unterkunft fahrgemeinschaft qm lohn teamleiter statistiker master projektmanager einsatzleiter; do timeout 2400 node scripts/zwilling-loest-1224/druecken.mjs $S/karte-prod.tsv $PWD/dist-mess $S/druck10 $p > $S/druck10-$p.log 2>&1; done
