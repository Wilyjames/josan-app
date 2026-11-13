S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/c956AUS/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin c956AUS $(cat out/c956AUS/rc)" >> file.log
pas() { echo "$(date -u +%H:%M) début $1 @$2" >> file.log; bash $S/wt.sh $1 $2 >> file.log 2>&1; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1"; mkdir -p $S/rendu-$1
  RENDU_DIR=$S/rendu-$1 bash $S/jouer.sh /home/user/wt/$1 $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
D=/home/user/wt/ausc956/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/
echo "$(date -u +%H:%M) début c956V" >> file.log; rm -rf "${S:?}/out/c956V-b" "${S:?}/out/c956V"; mkdir -p out/c956V-b
BLICK_STATE="$(cat $S/aus-state.json)" MW=1 BLICK_AUSGABE=1 BLICK_AUS=1 BLICK_EXTRA='{"material:ausgabe_ablage_foto":"an"}' BLICK_ROLLEN=master,material BLICK_COMBOS=1440-dark,390-light,390-dark,1440-light BLICK_FOTO=$S/foto-ablage.png BLICK_DIST=/tmp/aus-dist BLICK_BILDER=$S/out/c956V-b bash $S/jouer.sh /home/user/wt/ausc956 $S/blickv.txt c956V >> file.log 2>&1; echo "$(date -u +%H:%M) fin c956V $(cat out/c956V/rc)" >> file.log
rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
pas ausc956 c9561e4a6a l-ausg.txt
pas a2ma19 83b62c0d26 l-a2ma19.txt
echo "$(date -u +%H:%M) chaine5 vide" >> file.log
