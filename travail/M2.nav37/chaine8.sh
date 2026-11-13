S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
un() { W=/home/user/wt/$2; echo "$(date -u +%H:%M) début $1 ($3) @$(git -C $W rev-parse --short=10 HEAD)" >> file.log; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1" "${S:?}/bank-$1"; mkdir -p $S/rendu-$1 $S/bank-$1
  MW=1 RENDU_DIR=$S/rendu-$1 BANK_TMP=$S/bank-$1 bash $S/jouer.sh $W $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
bash $S/wt.sh gel75be 75be2f82b7 >> file.log 2>&1
un gelA gel75be l-gel.txt
un glocke gel75be l-glocke.txt
un notiz gel75be l-notiz.txt
D=/home/user/wt/gel75be/src/__tests__/rendu-vorwarnung; mkdir -p $D; for f in vorwarnung-rendu-browser.test.js vorwarnung-rendu.mjs; do git -C /home/user/josan-app show 5c021c21c5:src/__tests__/rendu-vorwarnung/$f > $D/$f; done
un jv gel75be l-jv.txt
rm -f "$D/vorwarnung-rendu-browser.test.js" "$D/vorwarnung-rendu.mjs"; rmdir "$D" 2>/dev/null
bash $S/wt.sh gelui b33a6a75e8 >> file.log 2>&1
un gelUI gelui l-ui.txt
echo "$(date -u +%H:%M) début a2ma19 @83b62c0d26" >> file.log; bash $S/wt.sh a2ma19 83b62c0d26 >> file.log 2>&1; rm -rf "${S:?}/out/a2ma19"
bash $S/jouer.sh /home/user/wt/a2ma19 $S/l-a2ma19.txt a2ma19 >> file.log 2>&1; echo "$(date -u +%H:%M) fin a2ma19 $(cat out/a2ma19/rc)" >> file.log
echo "$(date -u +%H:%M) chaine8 vide" >> file.log
