S=/tmp/claude-0/s/982755148180/scratchpad; N=$1; H=$2
echo "$H|$N|Zug 66 : Schwaches Netz hält nichts mehr auf, Schwarzes Brett mit Wily, Wily versteht mehr" >> $S/prod/lots/reihe.txt
touch $S/prod/lots/WARTE-PROD
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-h94 rev-parse 89850813a96) 0 > $S/band66.txt 2>&1 &
A=$(wc -l < $S/prod/lots/band.txt); until tail -n +$((A+1)) $S/prod/lots/band.txt | grep -qE "$N Test fertig|HALT .*$N|STOPP $N"; do sleep 3; done
grep "$N" $S/prod/lots/band.txt | tail -1 | cut -c1-200
grep -q "$N Test fertig" $S/prod/lots/band.txt || exit 1
timeout 200 node $S/start43.cjs https://josan-app-staging.josan-cockpit.workers.dev s66 2>&1 | tail -4; echo BEREIT
