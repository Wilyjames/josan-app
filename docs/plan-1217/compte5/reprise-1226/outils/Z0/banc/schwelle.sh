# schwelle.sh <sha> : diff.txt in der gebauten App, Fragen ab 0,70 (sw7) gegen 0,90 (sw9), Schlüssel an
S=/tmp/claude-0/s/129357222990/scratchpad; export UHR=2026-12-24T22:30:00+01:00 KARTE=$S/kn-vorn.tsv BANK_TMP=$S/bank SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql
cd $S/a; git checkout -q -f --detach $1 || exit 1
DIST=$S/bank/dist-7 node $S/bau.mjs > $S/bau7.log 2>&1 || { echo BAU; exit 1; }
sed -i 's/frage: 0\.7,/frage: 0.9,/' src/modules/assistent/vorrang1226.js; git diff --stat | tail -1
DIST=$S/bank/dist-9 node $S/bau.mjs > $S/bau9.log 2>&1 || { echo BAU; exit 1; }; git checkout -q -f .
for v in 7 9; do mkdir -p $S/sw$v; rm -f $S/sw$v/r1.json; DIST=$S/bank/dist-$v node scripts/z0-smart-v5/saetze.mjs $S/sw$v/r1.json $S/diff.txt > $S/sw$v/l.log 2>&1 & sleep 40; done; wait; echo SCHWELLE FERTIG
