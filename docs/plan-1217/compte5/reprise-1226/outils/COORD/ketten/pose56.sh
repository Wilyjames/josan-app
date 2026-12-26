S=/tmp/claude-0/s/982755148180/scratchpad; N=$1; H=$2
echo "$H|$N|Zug 56 : schwaches Netz, Foto an eine Person, Frag Wily ganz, Lohn-Regler, Live vom Server" >> $S/prod/lots/reihe.txt
touch $S/prod/lots/WARTE-PROD
setsid nohup bash $S/prod/lots-band3.sh $(git -C $S/wt-h94 rev-parse cf5ca7680b1) 0 > $S/band56.txt 2>&1 &
until grep -qE "$N Test fertig|HALT .*$N|STOPP $N" $S/prod/lots/band.txt; do sleep 3; done
grep "$N" $S/prod/lots/band.txt | tail -1 | cut -c1-200
grep -q "$N Test fertig" $S/prod/lots/band.txt || exit 1
timeout 200 node $S/start43.cjs https://josan-app-staging.josan-cockpit.workers.dev s56 2>&1 | tail -4; echo BEREIT
