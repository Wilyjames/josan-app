# app12.sh <sha> <Ziel> : baut, dann die 227 Sätze mit Schlüssel an (r1 Mitarbeiter, r2/r3 Büro), drei nebeneinander
S=/tmp/claude-0/s/129357222990/scratchpad; cd $S/a; cp scripts/z0-smart-v5/_s.mjs $S/_s.mjs; git checkout -q -f --detach $1; cp $S/_s.mjs scripts/z0-smart-v5/_s.mjs
export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql KARTE=$S/kn-vorn.tsv
node $S/bau.mjs > $S/bau.log 2>&1 || { echo BAU; exit 1; }; O=$S/$2; mkdir -p $O; rm -f $O/r1.json $O/r2.json $O/r3.json; cp $S/n9a/s1.txt $O/s1.txt; cat $S/n9a/s2.txt $S/n9a/s3.txt $S/n9a/s4.txt > $O/b.txt; P=$(cut -d'|' -f1 $O/b.txt | uniq | awk '!a[$0]++'); H=$(echo "$P" | head -6 | tr '\n' '|' | sed 's/|$//'); grep -E "^($H)\|" $O/b.txt > $O/s2.txt; grep -vE "^($H)\|" $O/b.txt > $O/s3.txt
for i in 1 2 3; do NR=12$i node scripts/z0-smart-v5/_s.mjs $O/r$i.json $O/s$i.txt > $O/l$i.log 2>&1 & sleep 30; done; wait; echo APP12 FERTIG
