S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "chaine14 vide" file.log; do sleep 15; done
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E" "${S:?}/bank-$E"; mkdir -p $S/bank-$E; env "$@" BANK_TMP=$S/bank-$E RENDU_DIR=$S/bank-$E bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
pose() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/; }
ote() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null; }
git -C /home/user/josan-app worktree remove --force /home/user/wt/lam39 2>/dev/null
SCH='text=Wochenplan|text=Detail|fill:0:06:00-18:00 ohne Pause|fill:1:18:00-06:00 P0|fill:2:21:00-07:45 P45|fill:3:25:99-15:00|shot:0|shot:1|shot:2|shot:3'
for x in "lohnV 851268db2a lohn8512" "lohnA 718cd806cf prod718c"; do set -- $x; E=$1; SHA=$2; W=$3
  [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; pose $W; rm -rf "${S:?}/out/$E" "${S:?}/out/$E-b"; mkdir -p out/$E-b; echo "$(date -u +%H:%M) début $E @$SHA" >> file.log
  BLICK_VIEWS=@Disposition BLICK_ROLLE=chefin BLICK_SCHRITTE="$SCH" MW=1 BLICK_DIST=/tmp/dist-$W BLICK_BILDER=$S/out/$E-b bash $S/jouer.sh /home/user/wt/$W $S/blickv.txt $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; ote $W; done
p lohnN lohn8512 851268db2a l-lohn8512.txt MW=3
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/lohnN/res.json > $S/l-lohnr.txt 2>/dev/null
if [ -s $S/l-lohnr.txt ]; then p lohnR lohn8512 851268db2a l-lohnr.txt MW=1; p lohnP prod718c 718cd806cf l-lohnr.txt MW=1; fi
echo "$(date -u +%H:%M) lohn fini" >> file.log
for w in lohn8512 prod718c; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p sonde t32 a52ca0f349 l-sonde.txt MW=1
p d14r d14 a80bd902ec l-d14r.txt MW=1
p d14b tr38b 729e94851f l-d14r.txt MW=1
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/lam39/res.json > $S/l-lamr.txt 2>/dev/null
for w in d14 tr38b t32; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
if [ -s $S/l-lamr.txt ]; then p lamr lam9de2 9de2ed10c1 l-lamr.txt MW=1; p lamb base39 c7399935ec l-lamr.txt MW=1; fi
for w in lam9de2 base39; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p a2fix a2fix 54f13a3614 l-a2fix.txt MW=3
p d6 d6 891df8c8d3 l-d6.txt MW=1
echo "$(date -u +%H:%M) chaine18 vide" >> file.log
