#!/bin/bash
# start4.sh jobsNr dist karte
S=/tmp/claude-0/s/090514444666/scratchpad; rm -rf $S/$1; mkdir $S/$1
nohup env S=$S WUR=$S/anc BANK_TMP=$S/bank JOBS=$S/$1 DIST=$2 KARTE=$3 AN= TZ=Europe/Berlin node $S/leb4.mjs > $S/$1.log 2>&1 &
for i in $(seq 1 100); do [ -f $S/$1/bereit ] && break; sleep 2; done; ls $S/$1; tail -2 $S/$1.log
