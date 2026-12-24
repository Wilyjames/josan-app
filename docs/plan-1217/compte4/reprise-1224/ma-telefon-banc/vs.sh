#!/bin/bash
# $1 = alt|heute|neu
cd /tmp/claude-0/s/512323973016/scratchpad/voll; pkill -9 -f "karte ../karte-"; pkill -9 -f "karte ../cles.tsv --port 4713"; sleep 1; K=$1; [ $1 = neu ] && K=heute;
nohup node scripts/ma-telefon-1223/offen.mjs --karte ../karte-$K.tsv --port 4713 --dist ../dist-$1 ${2:+--welt $2} > ../offen13.log 2>&1 &
for i in $(seq 1 100); do sleep 1; grep -qE "^offen|Node.js v" ../offen13.log && break; done; tail -1 ../offen13.log | cut -c1-300
