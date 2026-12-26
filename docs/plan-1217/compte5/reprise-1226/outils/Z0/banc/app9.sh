# app9.sh : Rest von app8 auf dem fertigen Bau dist-b ; erst jede ma-Hälfte allein, dann das Büro zu zweit
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/a; export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql
r() { KARTE=$S/$2 NR=$1-$3 timeout 1500 node scripts/z0-smart-v5/_s.mjs $S/$1/r$3.json $S/n9a/s$3.txt > $S/$1/l$3.log 2>&1; echo "$1 r$3 $(grep -o '"art": *"[a-z]*"' $S/$1/r$3.json | sort | uniq -c | tr '\n' ' ')"; }
rm -f $S/n9a/r1.json $S/n9b/r?.json; r n9a kn-an.tsv 1; r n9b kn-vorn.tsv 1
r n9a kn-an.tsv 3 & sleep 40; r n9b kn-vorn.tsv 2; wait; r n9b kn-vorn.tsv 3 & sleep 40; r n9b kn-vorn.tsv 4; wait; echo APP9 FERTIG
