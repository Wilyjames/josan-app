S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug2; N=$1
ERZEUGEN=1 TZ=Europe/Berlin npx vitest run src/__tests__/gate-sweep.test.js 2>&1 | grep -E "FAIL|Tests"
node scripts/register-vor-zug.mjs > $S/reg65.txt 2>&1; echo "register $? $(date +%T)"; grep -E "ROUGE|Error:" $S/reg64.txt | cut -c1-300
bash $S/listen.sh . > $S/listen65.txt 2>&1; ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js 2>&1 | grep -E "FAIL|Tests"
ALLEIN_BAUEN=1 npx vitest run src/lib/vernetzung/__tests__/allein-1225.test.js 2>&1 | grep -E "FAIL|Tests"
git add -u; git commit -q -F $S/cm65.txt; git push -q origin HEAD:c4/zug65-stand-0940; H=$(git rev-parse HEAD); echo "tête $H"
