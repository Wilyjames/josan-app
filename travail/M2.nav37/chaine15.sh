S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "chaine14 vide" file.log; do sleep 15; done
p() { E=$1; W=$2; SHA=$3; L=$4; echo "$(date -u +%H:%M) début $E @$SHA ($L)" >> file.log; [ -d /home/user/wt/$W ] || bash $S/wt.sh $W $SHA >> file.log 2>&1; rm -rf "${S:?}/out/$E"; MW=1 bash $S/jouer.sh /home/user/wt/$W $S/$L $E >> file.log 2>&1; echo "$(date -u +%H:%M) fin $E $(cat out/$E/rc)" >> file.log; }
p d14r d14 a80bd902ec l-d14r.txt
p d14b tr38b 729e94851f l-d14r.txt
echo "$(date -u +%H:%M) chaine15 vide" >> file.log
