# lauffall.sh <sha> <dir> <lettres> : questions de direction, clé éteinte
[ -n "$3" ] || exit 2
S=/tmp/claude-0/s/542888767230/scratchpad; cd $S/a && git checkout -q -f --detach $1 && cp $S/n/scripts/z0-smart-v5/saetze.mjs scripts/z0-smart-v5/saetze.mjs
export UHR=2026-12-24T22:30:00+01:00 BANK_TMP=$S/bank DIST=$S/bank/dist-b SAAT=$S/a/scripts/z0-smart-v5/saat-rechte.sql KARTE=${KARTE:-$S/kn.tsv}; mkdir -p $2; [ -z "$4" ] && { node $S/bau.mjs > $S/bau.log 2>&1 || { echo BAU-FEHLER; exit 1; }; }
: > $2/alle.txt; for i in $(echo $3 | grep -o .); do cut -d"|" -f1,3 $S/frage80$i.txt >> $2/alle.txt; done; grep "^chefin" $2/alle.txt > $2/c.txt; grep -v "^chefin" $2/alle.txt > $2/e.txt; n=$(( ($(wc -l < $2/alle.txt)+1)/2 )); head -$n $2/c.txt > $2/sa.txt; { tail -n +$((n+1)) $2/c.txt; cat $2/e.txt; } > $2/sb.txt
timeout 3000 node scripts/z0-smart-v5/saetze.mjs $2/ra.json $2/sa.txt > $2/la.log 2>&1 & sleep 45; timeout 3000 node scripts/z0-smart-v5/saetze.mjs $2/rb.json $2/sb.txt > $2/lb.log 2>&1; wait; echo ALLES FERTIG
