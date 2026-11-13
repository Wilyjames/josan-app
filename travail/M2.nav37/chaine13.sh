S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until [ -f out/d14/rc ]; do sleep 10; done; echo "$(date -u +%H:%M) fin d14 $(cat out/d14/rc)" >> file.log
p() { E=$1; W=$2; SHA=$3; L=$4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E"; MW=1 bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
p gel1r gel4d2b 4d2b6100ca l-gel1r.txt
p gel1p prod46b5 46b5f01613 l-gel1r.txt
p lam39 lam39 cb14660bfc lam39-cb14.txt
echo "$(date -u +%H:%M) chaine13 vide" >> file.log
