# allein.sh : jeder Satz in einem neuen Gespräch, Schlüssel an
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/a; export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=${DIST:-$S/bank/dist-b} SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql KARTE=$S/kn-vorn.tsv O=${1:-$S/ursache}
for n in h r; do rm -f $O/allein-$n.json; NR=al-$n node scripts/z0-smart-v5/_allein.mjs $O/allein-$n.json $O/allein-$n.txt > $O/allein-$n.log 2>&1 & sleep 25; done; wait; echo ALLEIN FERTIG
