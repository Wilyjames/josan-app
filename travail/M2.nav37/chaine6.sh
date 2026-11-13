S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/ausc956/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin ausc956 $(cat out/ausc956/rc)" >> file.log
D=/home/user/wt/ausc956/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/
echo "$(date -u +%H:%M) début c956W" >> file.log; rm -rf "${S:?}/out/c956W-b" "${S:?}/out/c956W"; mkdir -p out/c956W-b
BLICK_STATE="$(cat $S/aus-state.json)" MW=1 BLICK_AUSGABE=1 BLICK_AUS=1 BLICK_EXTRA='{"material:ausgabe_ablage_foto":"an"}' BLICK_ROLLEN=master,material BLICK_COMBOS=390-light,390-dark BLICK_FOTO=$S/foto-ablage.png BLICK_DIST=/tmp/aus-dist BLICK_BILDER=$S/out/c956W-b bash $S/jouer.sh /home/user/wt/ausc956 $S/blickv.txt c956W >> file.log 2>&1; echo "$(date -u +%H:%M) fin c956W $(cat out/c956W/rc)" >> file.log
rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null
echo "$(date -u +%H:%M) début a2ma19 @83b62c0d26" >> file.log; bash $S/wt.sh a2ma19 83b62c0d26 >> file.log 2>&1; rm -rf "${S:?}/out/a2ma19"
bash $S/jouer.sh /home/user/wt/a2ma19 $S/l-a2ma19.txt a2ma19 >> file.log 2>&1; echo "$(date -u +%H:%M) fin a2ma19 $(cat out/a2ma19/rc)" >> file.log
echo "$(date -u +%H:%M) chaine6 vide" >> file.log
