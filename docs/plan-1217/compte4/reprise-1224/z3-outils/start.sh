#!/bin/bash
# start.sh PORT DIST [WELT] : le banc ouvert, l'ancien du même port (le mien) s'arrête d'abord
S=/tmp/claude-0/s/742886069821/scratchpad; P=$(pgrep -f "offen.mjs p$1"); [ -n "$P" ] && { kill $P; sleep 1; kill -9 $P 2>/dev/null; sleep 1; }
cd $S/zug; D=$2 WELT=$3 PORT=$1 nohup node $S/z3/offen.mjs p$1 > $S/offen-$1.log 2>&1 &
for i in $(seq 90); do grep -q "^offen" $S/offen-$1.log && echo "offen $1 $2" && exit 0; sleep 1; done; tail -3 $S/offen-$1.log
