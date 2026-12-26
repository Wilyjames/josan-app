# examen.sh <dir> : build dans $S/a, puis 16 profils en deux moitiés parallèles
S=/tmp/claude-0/s/542888767230/scratchpad; X=$1; cd $S/a; export KARTE=${KARTE:-$S/kn.tsv} BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql
[ -z "$2" ] && { node $S/bau.mjs > $S/bau.log 2>&1 || { echo BAU-FEHLER; exit 1; }; }
cat $X/t*.txt | awk -F'|' '{print $1"|"$3}' > $X/alle.txt
mkdir -p $S/bank/p2; for i in 1 2 3 4; do awk -F'|' '{print $1"|"$3}' $X/t$i.txt > $X/s$i.txt; rm -f $X/r$i.json; done
(for i in 1 3; do timeout 3300 node scripts/z0-smart-v5/saetze.mjs $X/r$i.json $X/s$i.txt >$X/l$i.log 2>&1; done) &
sleep 60; for i in 2 4; do timeout 3300 node scripts/z0-smart-v5/saetze.mjs $X/r$i.json $X/s$i.txt >$X/l$i.log 2>&1; done; wait; echo EXAMEN FERTIG
