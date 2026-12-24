S=/tmp/claude-0/s/727889997307/scratchpad; cd /home/user/qma; export BANK_TMP=$S/bank; rm -rf $S/essY; mkdir -p $S/essY/bilder
K="--dist $S/bank/dist2 --karte /tmp/claude-0/s/727889997307/scratchpad/karte-heute.tsv"; D=scripts/planspiel-direkt-1223
l(){ n=$1; shift; timeout 1500 node $D/"$@" $K </dev/null > $S/essY/$n.log 2>&1; echo "$n rc $? | gruen $(grep -c '^OK' $S/essY/$n.log) rot $(grep -c '^ROT' $S/essY/$n.log) | $(tail -1 $S/essY/$n.log | cut -c1-120)"; }
l lohn lohn-haus.mjs --droles chefin,lohn,einsatzleiter --bilder $S/essY/bilder
l qm qm-leitwerk.mjs
l ziel ziel-modul.mjs
l qmgesten qm-gesten.mjs
l leiste leiste-zu.mjs
l josan josan-wartet.mjs
l auftrag neuer-auftrag.mjs
l ganz seite-ganz-live.mjs
