# app10.sh <sha> : nur die 75 Sätze der Mitarbeiter, Schlüssel aus (n10a) und an (n10b), nebeneinander
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/a; cp scripts/z0-smart-v5/_s.mjs $S/_s.mjs; git checkout -q -f --detach $1; cp $S/_s.mjs scripts/z0-smart-v5/_s.mjs
export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql
node $S/bau.mjs > $S/bau.log 2>&1 || { echo BAU; exit 1; }; mkdir -p $S/n10a $S/n10b; rm -f $S/n10a/r1.json $S/n10b/r1.json
NR=10a KARTE=$S/kn-an.tsv node scripts/z0-smart-v5/_s.mjs $S/n10a/r1.json $S/n9a/s1.txt > $S/n10a/l.log 2>&1 & sleep 30
NR=10b KARTE=$S/kn-vorn.tsv node scripts/z0-smart-v5/_s.mjs $S/n10b/r1.json $S/n9a/s1.txt > $S/n10b/l.log 2>&1; wait; echo APP10 FERTIG
