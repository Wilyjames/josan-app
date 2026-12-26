S=/tmp/claude-0/s/982755148180/scratchpad; N=zug54-1225
bash $S/listen54kette.sh $N; H=$(git -C $S/wt-zug2 rev-parse HEAD)
for s in $(cut -d" " -f1 $S/zug54-drin.txt | sort -u); do git -C $S/wt-zug2 merge-base --is-ancestor $s $H || { echo "FEHLT $s : HALT"; exit 1; }; done; echo "alle Lose drin"
while pgrep -f "^bash $S/prod/lots-band3.sh" >/dev/null; do sleep 3; done
touch $S/prod/lots/WARTE-PROD
echo "$H|$N|Zug 54 : Wily antwortet zuerst, Mikrofon ohne Laden, Lohn-Regler, Live" >> $S/prod/lots/reihe.txt
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-hotma rev-parse HEAD) 0 > $S/band54.txt 2>&1 &
until grep -qE "$N Test fertig|HALT Test $N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done; tail -1 $S/prod/lots/band.txt | cut -c1-200
grep -q "$N Test fertig" $S/prod/lots/band.txt || exit 1
K=$(timeout 200 node $S/start43.cjs https://josan-app-staging.josan-cockpit.workers.dev s54 2>&1 | tail -4); echo "$K"
echo BEREIT
