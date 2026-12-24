source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
K=/tmp/claude-0/s/431028195639/scratchpad/prod/kopf
: > $K/h102c.log
timeout 170 node st-kopf.mjs $K/h102c-360.json 360 780 >> $K/h102c.log 2>&1
timeout 170 node st-kopf.mjs $K/h102c-1440.json 1440 900 >> $K/h102c.log 2>&1
for w in 360 1440; do echo "== $w" >> $K/h102c.log; node kopf-vergleich.mjs $K/h102-$w.json $K/h102c-$w.json >> $K/h102c.log 2>&1; done
echo fertig >> $K/h102c.log
