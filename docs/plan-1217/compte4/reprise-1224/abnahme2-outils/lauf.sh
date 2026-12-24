#!/bin/bash
# lauf.sh <dir> <tree> <dist> <karte>
S=/tmp/claude-0/s/358427393087/scratchpad; rm -rf $1; mkdir -p $1; cd $2; KARTE=$4 node $S/nov/scripts/planspiel-direkt-wege-1223/offener-stand.mjs $3 $1 > $1/log 2>&1 &
i=0; for f in $S/mm/seq/*.js; do i=$((i+1)); cp $f $1/x.js; mv $1/x.js $1/in-$i.js; for j in $(seq 1 700); do [ -f $1/out-$i.txt ] && break; sleep 1; done; done; echo FERTIG > $1/ende; wait
