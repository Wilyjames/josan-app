S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug2; N=$1
node scripts/register-vor-zug.mjs > $S/reg47.txt 2>&1; echo "register $? $(date +%T)"; grep -E "ROUGE|Error:" $S/reg47.txt | cut -c1-300
bash $S/listen.sh . > $S/listen47.txt 2>&1; ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js 2>&1 | grep -E "FAIL|Tests"
git add -u; git commit -q -F $S/cm47.txt; git push -q origin HEAD:c4/zug47-stand-0810; H=$(git rev-parse HEAD); echo "tête $H"
echo "$H|$N|Train 47 : die alten Namen der Knöpfe und Reiter und die alten Rahmen der Listen sind zurück, neue Schrift und Smart ruhig, Wily antwortet in der Stadt, ein Euro überall gleich" >> $S/prod/lots/reihe.txt; bash $S/prod/lots-band3.sh 16c9237bc23 0
