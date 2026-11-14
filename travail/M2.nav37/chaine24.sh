S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E" "${S:?}/bank-$E"; mkdir -p $S/bank-$E; env "$@" BANK_TMP=$S/bank-$E RENDU_DIR=$S/bank-$E bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
rouges() { node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/$1/res.json > $S/$2 2>/dev/null; }


until [ -f out/sonde/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin sonde $(cat out/sonde/rc)" >> file.log
git -C /home/user/josan-app worktree remove --force /home/user/wt/t32 2>/dev/null
p regel1 regel38 f5698fe663 l-regel1.txt MW=3
rouges regel1 l-regel1r.txt
if [ -s $S/l-regel1r.txt ]; then p regel1R regel38 f5698fe663 l-regel1r.txt MW=1; p regel1P prod9af8 9af8019d5b l-regel1r.txt MW=1; fi
echo "$(date -u +%H:%M) regel1 fini" >> file.log
for w in regel38 prod9af8; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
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
echo "$(date -u +%H:%M) chaine24 vide" >> file.log
