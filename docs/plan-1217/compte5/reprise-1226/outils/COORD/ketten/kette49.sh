S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug2; N=$1
node scripts/register-vor-zug.mjs > $S/reg49.txt 2>&1; echo "register $? $(date +%T)"; grep -E "ROUGE|Error:" $S/reg49.txt | cut -c1-300
bash $S/listen.sh . > $S/listen49.txt 2>&1; ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js 2>&1 | grep -E "FAIL|Tests"
ALLEIN_BAUEN=1 npx vitest run src/lib/vernetzung/__tests__/allein-1225.test.js 2>&1 | grep -E "FAIL|Tests"
git add -u; git commit -q -F $S/cm49.txt; git push -q origin HEAD:c4/zug49-stand-1055; H=$(git rev-parse HEAD); echo "tête $H"
echo "$H|$N|Train 49 : Wily versteht mehr und führt alle Aufträge der Leute aus, die Stadt öffnet schneller, Zahlungen prüfen, eine Einstellung gilt sofort auf jedem Gerät" >> $S/prod/lots/reihe.txt; bash $S/prod/lots-band3.sh VORSHA 0
