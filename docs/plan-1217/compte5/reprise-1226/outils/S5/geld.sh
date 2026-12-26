S=/tmp/claude-0/s/169228805995/scratchpad; cd $S/basis; rm -f $S/geld.fertig $S/geld.jsonl; mkdir -p $S/geldtmp
[ -d $S/geldtmp/dist ] || { mv $S/dist-a3 $S/geldtmp/dist; cp $S/dist-a3.stand $S/geldtmp/dist.stand; }
BANK_TMP=$S/geldtmp node scripts/josan-handeln-1223/geld-schirm.mjs --karte scripts/z0-smart-v5/schluessel.tsv --aus $S/geld.jsonl --an josan:wily_trainiert_1225 > $S/geld.log 2>&1; touch $S/geld.fertig
