S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/planapres/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin planapres $(cat out/planapres/rc)" >> file.log
pas() { echo "$(date -u +%H:%M) début $1 @$2" >> file.log; bash $S/wt.sh $1 $2 >> file.log 2>&1; rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1"; mkdir -p $S/rendu-$1
  RENDU_DIR=$S/rendu-$1 bash $S/jouer.sh /home/user/wt/$1 $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log; }
pas ausgrendu 8a1d92f7ab l-ausg.txt
pas tankfin 6fe73f6d54 l-tank.txt
echo "$(date -u +%H:%M) PERF MA 10 tours : Haf47 / H51b" >> file.log
for p in "Haf47 perfaf47" "H51b perf51b"; do set -- $p; D=/home/user/wt/$2/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-p.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/
  rm -rf "${S:?}/out/$1-b" "${S:?}/out/$1"; mkdir -p out/$1-b; MW=1 BLICK_PERF=1 BLICK_AUS=1 BLICK_N=10 BLICK_LATENZ=100 BLICK_CPU=4 BLICK_ZIELE="mitarbeiter|390|" BLICK_DIST=/tmp/perf-dist-$1 BLICK_BILDER=$S/out/$1-b bash $S/jouer.sh /home/user/wt/$2 $S/blickv.txt $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log
  rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null; done
pas a2ma19 83b62c0d26 l-a2ma19.txt
echo "$(date -u +%H:%M) chaine3 vide" >> file.log
