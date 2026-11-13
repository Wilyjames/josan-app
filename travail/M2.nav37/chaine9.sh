S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
un() { W=/home/user/wt/$2; echo "$(date -u +%H:%M) début $1 ($3) @$(git -C $W rev-parse --short=10 HEAD)" >> file.log; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1" "${S:?}/bank-$1"; mkdir -p $S/rendu-$1 $S/bank-$1
  MW=1 RENDU_DIR=$S/rendu-$1 BANK_TMP=$S/bank-$1 bash $S/jouer.sh $W $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
until [ -f out/notiz/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin notiz $(cat out/notiz/rc)" >> file.log
D=/home/user/wt/gel75be/src/__tests__/rendu-vorwarnung; mkdir -p $D
for f in vorwarnung-rendu-browser.test.js vorwarnung-rendu.mjs; do git -C /home/user/josan-app show 5c021c21c5:src/__tests__/rendu-vorwarnung/$f > $D/$f; done
un jv gel75be l-jv.txt
rm -f "$D/vorwarnung-rendu-browser.test.js" "$D/vorwarnung-rendu.mjs"
bash $S/wt.sh gelui b33a6a75e8 >> file.log 2>&1
un gelUI gelui l-ui.txt
# captures propres (pilote local, non commis) sur 75be
cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp /home/user/josan-app/src/__tests__/rendu-vorwarnung/blick-v-browser.test.js $D/ 2>/dev/null || cp $S/blick-v-browser.test.js $D/
cap() { E=$1; shift; rm -rf "${S:?}/out/$E" "${S:?}/out/$E-b"; mkdir -p out/$E-b; echo "$(date -u +%H:%M) début $E" >> file.log
  env "$@" MW=1 BLICK_DIST=/tmp/gel-dist BLICK_BILDER=$S/out/$E-b bash $S/jouer.sh /home/user/wt/gel75be $S/blickv.txt $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
cap glkC BLICK_VIEWS=plan BLICK_ROLLE=chefin BLICK_SCHRITTE='[data-anker="schale-glocke-knopf"]'
cap wpAUSc BLICK_VIEWS=plan BLICK_ROLLE=chefin BLICK_SCHRITTE='text=Wochenplan'
cap wpEINc BLICK_VIEWS=plan BLICK_ROLLE=chefin BLICK_SCHRITTE='text=Wochenplan' BLICK_EXTRA='{"planung:archivierte_woche_gesperrt":"an","uebernahme:rueckgabe_gesperrt":"an","planung:arbzg_streng":"aus"}'
cap wpEINm BLICK_VIEWS=plan BLICK_ROLLE=master BLICK_SCHRITTE='text=Wochenplan' BLICK_EXTRA='{"planung:arbzg_streng":"aus"}'
rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
echo "$(date -u +%H:%M) début a2ma19 @83b62c0d26" >> file.log; bash $S/wt.sh a2ma19 83b62c0d26 >> file.log 2>&1; rm -rf "${S:?}/out/a2ma19"
bash $S/jouer.sh /home/user/wt/a2ma19 $S/l-a2ma19.txt a2ma19 >> file.log 2>&1; echo "$(date -u +%H:%M) fin a2ma19 $(cat out/a2ma19/rc)" >> file.log
echo "$(date -u +%H:%M) chaine9 vide" >> file.log
