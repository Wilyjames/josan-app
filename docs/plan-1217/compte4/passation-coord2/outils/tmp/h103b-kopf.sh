source /tmp/claude-0/s/431028195639/scratchpad/prod/umgebung-pose.sh
cd /tmp/claude-0/s/431028195639/scratchpad/sinn
K=/tmp/claude-0/s/431028195639/scratchpad/prod/kopf
: > $K/h103b.log
for g in "360 780" "1440 900" "768 1024"; do set -- $g; timeout 200 node st-kopf.mjs $K/h103b-$1.json $1 $2 >> $K/h103b.log 2>&1; echo "== $1" >> $K/h103b.log; node kopf-vergleich.mjs $K/h102-$1.json $K/h103b-$1.json >> $K/h103b.log 2>&1; done
echo fertig >> $K/h103b.log
