# app11.sh : Büro (s2..s4) auf dem fertigen Bau dist-b, Schlüssel aus (n10a) und an (n10b) nebeneinander
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/a; export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql; cat $S/n9a/s2.txt $S/n9a/s3.txt $S/n9a/s4.txt > $S/n10a/buero.txt
for v in a:kn-an b:kn-vorn; do NR=11${v%%:*} KARTE=$S/${v##*:}.tsv node scripts/z0-smart-v5/_s.mjs $S/n10${v%%:*}/r2.json $S/n10a/buero.txt > $S/n10${v%%:*}/l2.log 2>&1 & sleep 40; done; wait; echo APP11 FERTIG
