S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "chaine30 vide" file.log; do sleep 20; done
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E" "${S:?}/bank-$E"; mkdir -p $S/bank-$E; env "$@" BANK_TMP=$S/bank-$E RENDU_DIR=$S/bank-$E bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
for w in revueb gel4d2b; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p t31 t31 12005a71c6 l-t31.txt MW=3
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/t31/res.json > $S/l-t31r.txt 2>/dev/null
if [ -s $S/l-t31r.txt ]; then p t31R t31 12005a71c6 l-t31r.txt MW=1; p t31B base39b 51b40de7b9 l-t31r.txt MW=1; fi
echo "$(date -u +%H:%M) chaine31 vide" >> file.log
