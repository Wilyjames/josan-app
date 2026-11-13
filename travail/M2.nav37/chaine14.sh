S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/d14/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin d14 $(cat out/d14/rc)" >> file.log
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E" "${S:?}/bank-$E"; mkdir -p $S/bank-$E; env "$@" BANK_TMP=$S/bank-$E RENDU_DIR=$S/bank-$E bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
bash $S/wt.sh prod46b5 46b5f01613 >> file.log 2>&1
D=/home/user/wt/prod46b5/src/__tests__/sicht-38-gel; mkdir -p $D; for f in sicht-38-gel-browser.test.js rendu-gel.mjs; do git -C /home/user/josan-app show 2f2628a1d2:src/__tests__/sicht-38-gel/$f > $D/$f; done
p gelP prod46b5 46b5f01613 l-gel.txt MW=1
rm -f "$D/sicht-38-gel-browser.test.js" "$D/rendu-gel.mjs"; rmdir "$D" 2>/dev/null
p gel1r gel4d2b 4d2b6100ca l-gel1r.txt MW=1
p gel1p prod46b5 46b5f01613 l-gel1r.txt MW=1
p lam39 lam39 cb14660bfc lam39-cb14.txt MW=3
echo "$(date -u +%H:%M) chaine14 vide" >> file.log
