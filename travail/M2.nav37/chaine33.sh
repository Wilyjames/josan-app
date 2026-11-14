S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E" "${S:?}/bank-$E"; mkdir -p $S/bank-$E; env "$@" BANK_TMP=$S/bank-$E RENDU_DIR=$S/bank-$E bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
rouges() { node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/$1/res.json > $S/$2 2>/dev/null; }


until [ -f out/sonde2/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin sonde2 $(cat out/sonde2/rc)" >> file.log
git -C /home/user/josan-app worktree remove --force /home/user/wt/t32b 2>/dev/null
pose() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/blick-rendu-a.mjs $D/blick-rendu.mjs; cp $S/blick-v-browser.test.js $D/; }
ote() { D=/home/user/wt/$1/src/__tests__/rendu-vorwarnung; rm -f "$D/blick-rendu.mjs" "$D/blick-v-browser.test.js"; rmdir "$D" 2>/dev/null; }
cap() { W=$1; SHA=$2; E=$3; shift 3; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; pose $W; rm -rf "${S:?}/out/$E" "${S:?}/out/$E-b"; mkdir -p out/$E-b; echo "$(date -u +%H:%M) début $E @$SHA" >> file.log
  env "$@" MW=1 BLICK_DIST=/tmp/dist-$W BLICK_BILDER=$S/out/$E-b bash $S/jouer.sh /home/user/wt/$W $S/blickv.txt $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; ote $W; }
for x in "a3av d420a94717 a3vor" "a3ap 31ba7fbe59 a3nach"; do set -- $x; W=$1; SHA=$2; E=$3
  cap $W $SHA ${E}C BLICK_VIEWS=@Unterkunft BLICK_ROLLE=chefin BLICK_SCHRITTE=reihe
  cap $W $SHA ${E}V BLICK_VIEWS=@Unterkunft BLICK_ROLLE=verwaltung BLICK_SCHRITTE=reihe
  cap $W $SHA ${E}M BLICK_VIEWS=@Kraftstoff,@Material,@Fahrgemeinschaften,@Projekte BLICK_ROLLE=chefin BLICK_COMBOS=390-light BLICK_SCHRITTE=reihe
done
p a4 a3av d420a94717 l-a4.txt MW=1
echo "$(date -u +%H:%M) A3/A4 fini" >> file.log
for x in "b01v 354fa246b7 base39h" "b01n c59c229e75 b01n"; do set -- $x; E=$1; SHA=$2; W=$3
  cap $W $SHA ${E}psa BLICK_VIEWS=@Heute BLICK_ROLLE=mitarbeiter "BLICK_SCHRITTE=teil=PSA & Kleidung bestätigen"
  cap $W $SHA ${E}uw BLICK_VIEWS=@Heute BLICK_ROLLE=mitarbeiter "BLICK_SCHRITTE=teil=Unterweisung lesen und bestätigen"
  cap $W $SHA ${E}br BLICK_VIEWS=@Heute BLICK_ROLLE=mitarbeiter "BLICK_SCHRITTE=text=Lesen"
done
for w in base39h b01n; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
echo "$(date -u +%H:%M) ba01 fini" >> file.log
p a8 a8 332ede1036 l-a8.txt MW=1
p a1 a1 5de75eb6a8 l-a1.txt MW=1
p a1g a1g a538618de4 l-a1.txt MW=1
D=/home/user/wt/a1g/src/__tests__/sicht-38-gel; mkdir -p $D; for f in sicht-38-gel-browser.test.js rendu-gel.mjs; do git -C /home/user/josan-app show 2f2628a1d2:src/__tests__/sicht-38-gel/$f > $D/$f; done
p a1s a1g a538618de4 l-gel.txt MW=1
rm -f "$D/sicht-38-gel-browser.test.js" "$D/rendu-gel.mjs"; rmdir "$D" 2>/dev/null
git -C /home/user/josan-app worktree remove --force /home/user/wt/a1g 2>/dev/null
for w in a8 a1; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
for x in "a7v d420a94717 a3av" "a7n 25fe736a79 a7n"; do set -- $x; E=$1; SHA=$2; W=$3
  [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; D=/home/user/wt/$W/src/__tests__/rendu-vorwarnung; mkdir -p $D; cp $S/vr-a7.mjs $S/a7-browser.test.js $D/
  rm -rf "${S:?}/out/$E" "${S:?}/out/$E-b"; mkdir -p out/$E-b; echo "$(date -u +%H:%M) début $E @$SHA" >> file.log
  MW=1 BANK_TMP=$S/bank-$E A7_BILDER=$S/out/$E-b bash $S/jouer.sh /home/user/wt/$W $S/l-a7.txt $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log
  rm -f "$D/vr-a7.mjs" "$D/a7-browser.test.js"; rmdir "$D" 2>/dev/null; done
for w in a7n; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
echo "$(date -u +%H:%M) A7 fini" >> file.log
D=/home/user/wt/a2s/src/__tests__/sicht-38-gel; [ -d /home/user/wt/a2s ] || bash $S/wt.sh a2s 966de9f385 >> file.log 2>&1; mkdir -p $D; for f in sicht-38-gel-browser.test.js rendu-gel.mjs; do git -C /home/user/josan-app show 2f2628a1d2:src/__tests__/sicht-38-gel/$f > $D/$f; done
p a2s a2s 966de9f385 l-gel.txt MW=1
rm -f "$D/sicht-38-gel-browser.test.js" "$D/rendu-gel.mjs"; rmdir "$D" 2>/dev/null
p a2n a2s 966de9f385 l-a2n.txt MW=3
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/a2n/res.json > $S/l-a2nr.txt 2>/dev/null
if [ -s $S/l-a2nr.txt ]; then p a2nR a2s 966de9f385 l-a2nr.txt MW=1; p a2nB a3av d420a94717 l-a2nr.txt MW=1; fi
git -C /home/user/josan-app worktree remove --force /home/user/wt/a2s 2>/dev/null
echo "$(date -u +%H:%M) A2 fini" >> file.log
git -C /home/user/josan-app worktree remove --force /home/user/wt/a3av 2>/dev/null
for w in a3ap; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p d14n d14n 1a6180fdb0 l-d14all.txt MW=3
rouges d14n l-d14nr.txt
if [ -s $S/l-d14nr.txt ]; then p d14nR d14n 1a6180fdb0 l-d14nr.txt MW=1; p d14nB tr38b 729e94851f l-d14nr.txt MW=1; fi
for w in d14 d14n tr38b t32; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
rouges lam39 l-lamr.txt
if [ -s $S/l-lamr.txt ]; then p lamr lam9de2 9de2ed10c1 l-lamr.txt MW=1; p lamb base39 c7399935ec l-lamr.txt MW=1; fi
for w in lam9de2 base39; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p a2fix a2fix 54f13a3614 l-a2fix.txt MW=3
p d6 d6 891df8c8d3 l-d6.txt MW=1
for w in a2fix d6; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p revueb revueb 9a17bb3528 l-revueb.txt MW=3
rouges revueb l-revuebr.txt
if [ -s $S/l-revuebr.txt ]; then p revuebR revueb 9a17bb3528 l-revuebr.txt MW=1; p revuebB gel4d2b 4d2b6100ca l-revuebr.txt MW=1; fi
echo "$(date -u +%H:%M) chaine30 vide" >> file.log
