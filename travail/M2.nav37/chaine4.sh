S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/H51b/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin H51b $(cat out/H51b/rc)" >> file.log
D=/home/user/wt/perf51b/src/__tests__/rendu-vorwarnung; rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
pas() { echo "$(date -u +%H:%M) début $1 @$2" >> file.log; bash $S/wt.sh $1 $2 >> file.log 2>&1; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1"; mkdir -p $S/rendu-$1
  RENDU_DIR=$S/rendu-$1 bash $S/jouer.sh /home/user/wt/$1 $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
# captures à la main sur c956 (pilote local, non commis), puis banc de M4
bash $S/wt.sh ausc956 c9561e4a6a >> file.log 2>&1; D=/home/user/wt/ausc956/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/
for p in "c956EIN an master,material 1440-light,1440-dark,390-light,390-dark" "c956AUS aus master 1440-light,390-light"; do set -- $p; echo "$(date -u +%H:%M) début $1" >> file.log; rm -rf "${S:?}/out/$1-b" "${S:?}/out/$1"; mkdir -p out/$1-b
  BLICK_STATE="$(cat $S/aus-state.json)" MW=1 BLICK_AUSGABE=1 BLICK_AUS=1 BLICK_EXTRA="{\"material:ausgabe_ablage_foto\":\"$2\"}" BLICK_ROLLEN=$3 BLICK_COMBOS=$4 BLICK_FOTO=$S/foto-ablage.png BLICK_DIST=/tmp/aus-dist BLICK_BILDER=$S/out/$1-b bash $S/jouer.sh /home/user/wt/ausc956 $S/blickv.txt $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; done
rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
pas ausc956 c9561e4a6a l-ausg.txt
pas a2ma19 83b62c0d26 l-a2ma19.txt
echo "$(date -u +%H:%M) chaine4 vide" >> file.log
