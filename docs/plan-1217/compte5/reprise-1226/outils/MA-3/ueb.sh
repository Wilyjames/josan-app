S=__S__; cd $S/wt6
cat $S/gef/lern-gefahr-*.txt $S/gef/gefahr-[abcdyz].txt | sort -u > scripts/wily-gefahr-1226/gefahr.txt
cat $S/gef/lern-harmlos-*.txt $S/gef/harmlos-[abcdyz].txt $S/gef/mehr-harmlos*.txt 2>/dev/null| sort -u > scripts/wily-gefahr-1226/harmlos.txt
wc -l scripts/wily-gefahr-1226/*.txt; time node scripts/wily-gefahr-1226/ueben.mjs $*
