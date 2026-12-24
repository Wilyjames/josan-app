source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
B=/tmp/claude-0/s/431028195639/scratchpad/prod/h104; mkdir -p $B
(WARTE=2800 DROLE=chefin timeout 900 node st-rundgang.mjs $B/r360 360 780 > $B/r360.txt 2>&1) &
(WARTE=2800 DROLE=master timeout 900 node st-rundgang.mjs $B/r1440 1440 900 > $B/r1440.txt 2>&1) &
wait; echo fertig >> $B/r360.txt
K=/tmp/claude-0/s/431028195639/scratchpad/prod/kopf
: > $K/h104.log
for g in "360 780" "1440 900" "768 1024"; do set -- $g; timeout 200 node st-kopf.mjs $K/h104-$1.json $1 $2 >> $K/h104.log 2>&1; echo "== $1" >> $K/h104.log; node kopf-vergleich.mjs $K/h102-$1.json $K/h104-$1.json >> $K/h104.log 2>&1; done
echo fertig >> $K/h104.log
