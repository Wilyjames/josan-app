S=/tmp/claude-0/s/394410623593/scratchpad
for br in $1; do kill -9 $(cat $S/rec/srv-4833.pid); bash $S/rec/start2.sh 4833 d-lx karte-neu.tsv; for i in $(seq 60); do echo 'log("da")' | bash $S/rec/sag.sh 4833 20 | grep -q da && break; sleep 4; done
bash $S/rec/sag.sh 4833 100 < $S/jagd/tank.js | head -c 20; bash $S/rec/sag.sh 4833 60 < $S/jagd/teil1.js;  (echo "const ROLLE='${2:-kraftstoff}',BR=$br;"; cat $S/jagd/weg.js) | bash $S/rec/sag.sh 4833 280; done
