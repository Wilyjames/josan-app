S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "chaine18 vide" file.log; do sleep 20; done
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E"; env "$@" bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
for w in a2fix d6; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p revueb revueb 9a17bb3528 l-revueb.txt MW=3
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/revueb/res.json > $S/l-revuebr.txt 2>/dev/null
if [ -s $S/l-revuebr.txt ]; then p revuebR revueb 9a17bb3528 l-revuebr.txt MW=1; p revuebB gel4d2b 4d2b6100ca l-revuebr.txt MW=1; fi
echo "$(date -u +%H:%M) chaine19 vide" >> file.log
