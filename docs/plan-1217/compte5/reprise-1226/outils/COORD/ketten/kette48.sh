S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug2; N=$1
node scripts/register-vor-zug.mjs > $S/reg48.txt 2>&1; echo "register $? $(date +%T)"; grep -E "ROUGE|Error:" $S/reg48.txt | cut -c1-300
bash $S/listen.sh . > $S/listen48.txt 2>&1; ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js 2>&1 | grep -E "FAIL|Tests"
ALLEIN_BAUEN=1 npx vitest run src/lib/vernetzung/__tests__/allein-1225.test.js 2>&1 | grep -E "FAIL|Tests"
git add -u; git commit -q -F $S/cm48.txt; git push -q origin HEAD:c4/zug48-stand-1000; H=$(git rev-parse HEAD); echo "tête $H"
echo "$H|$N|Train 48 : die Bildschirme sind zurück wie vorher: Reiter, Wochen und Filter offen in jedem Modul, Leitwerk mit allen Reitern, Wily führt den Dialog" >> $S/prod/lots/reihe.txt; bash $S/prod/lots-band3.sh fec4ce615cb 1
