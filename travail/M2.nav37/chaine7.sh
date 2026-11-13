S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
pas() { echo "$(date -u +%H:%M) début $1 @$2" >> file.log; bash $S/wt.sh $1 $2 >> file.log 2>&1; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1"; mkdir -p $S/rendu-$1
  RENDU_DIR=$S/rendu-$1 bash $S/jouer.sh /home/user/wt/$1 $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
D=/home/user/wt/pa79da/src/__tests__/rendu-vorwarnung; rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
pas pa79da 79da8254b4 l-pa231.txt
pas aus09b8 09b83afced l-ausg.txt
D=/home/user/wt/aus09b8/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/
echo "$(date -u +%H:%M) début dc82EIN" >> file.log; rm -rf "${S:?}/out/dc82EIN-b" "${S:?}/out/dc82EIN"; mkdir -p out/dc82EIN-b
BLICK_STATE="$(cat $S/aus-state.json)" MW=1 BLICK_AUSGABE=1 BLICK_AUS=1 BLICK_EXTRA='{"material:ausgabe_ablage_foto":"an"}' BLICK_ROLLEN=master,material BLICK_COMBOS=390-light,390-dark BLICK_FOTO=$S/foto-ablage.png BLICK_DIST=/tmp/aus-dist BLICK_BILDER=$S/out/dc82EIN-b bash $S/jouer.sh /home/user/wt/aus09b8 $S/blickv.txt dc82EIN >> file.log 2>&1; echo "$(date -u +%H:%M) fin dc82EIN $(cat out/dc82EIN/rc)" >> file.log
rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
pas lohn0176 0176375eab l-lohn286.txt
pas a2ma19 83b62c0d26 l-a2ma19.txt
echo "$(date -u +%H:%M) chaine7 vide" >> file.log
