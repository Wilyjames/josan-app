S=${S:?mettre S = ton scratchpad}; cd $S/tr8; mkdir -p $S/kette-t26c
ERZEUGEN=1 timeout 900 npx vitest run src/__tests__/gate-sweep.test.js > $S/gs-t26c.log 2>&1; echo gatesweep=$?
bash $S/kette.sh $S/tr8 $S/kette-t26c > $S/kette-t26c.log 2>&1; echo kette=$?
grep -E "EXIT=[1-9]|passages|PORTE" $S/kette-t26c.log
npm run build > $S/build-t26c.log 2>&1; echo build=$?
timeout 5400 npx vitest run src/modules/dispoteam src/modules/chat src/modules/maTeamB1 src/modules/maTeamB2 src/__tests__/komm-12 src/__tests__/lauf4 src/__tests__/gate-sweep.test.js $(grep -rlE "kommRahmen|komm12-ma-premium|design\.|harmonie-auf-akzent" src/__tests__ --include=*.test.* | tr "\n" " ") > $S/banc-t26c.log 2>&1; echo banc=$?
grep -E "Test Files|Tests " $S/banc-t26c.log; grep -E "^ ❯ .*failed|^ FAIL" $S/banc-t26c.log | sort -u | head -30
