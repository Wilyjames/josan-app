S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "chaine15 vide" file.log; do sleep 15; done
p() { E=$1; W=$2; SHA=$3; L=$4; shift 4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E"; env "$@" bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status==="failed")console.log(t.name.replace(/.*\/(src|scripts)\//,"$1/"))' $S/out/lam39/res.json > $S/l-lamr.txt 2>/dev/null
if [ -s $S/l-lamr.txt ]; then p lamr lam9de2 9de2ed10c1 l-lamr.txt MW=1; p lamb base39 c7399935ec l-lamr.txt MW=1; fi
for w in gel4d2b prod46b5 d14 tr38b lam39; do git -C /home/user/josan-app worktree remove --force /home/user/wt/$w 2>/dev/null; done
p a2fix a2fix 54f13a3614 l-a2fix.txt MW=3
p d6 d6 891df8c8d3 l-d6.txt MW=1
echo "$(date -u +%H:%M) chaine16 vide" >> file.log
