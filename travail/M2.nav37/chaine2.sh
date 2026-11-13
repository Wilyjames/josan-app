S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; cd $S
until grep -q "fin nav189" file.log; do sleep 15; done
for p in "planapres 05751add35 l-plan.txt" "ausgrendu 8a1d92f7ab l-ausg.txt" "tankfin 6fe73f6d54 l-tank.txt" "a2ma19 83b62c0d26 l-a2ma19.txt"; do set -- $p
  echo "$(date -u +%H:%M) début $1 @$2" >> file.log; bash $S/wt.sh $1 $2 >> file.log 2>&1
  rm -rf "${S:?}/out/$1" "${S:?}/rendu-$1"; mkdir -p $S/rendu-$1
  RENDU_DIR=$S/rendu-$1 bash $S/jouer.sh /home/user/wt/$1 $S/$3 $1 >> file.log 2>&1; echo "$(date -u +%H:%M) fin $1 $(cat out/$1/rc)" >> file.log
done
echo "$(date -u +%H:%M) chaine2 vide" >> file.log
