#!/bin/bash
# start.sh <dir> <tree> <dist> <karte> : öffnet den Prüfstand und lässt ihn offen
W=$(dirname $(readlink -f $0)); mkdir -p $1; cd $2; exec env BANK_TMP=${BANK_TMP:-$W/../btmp} KARTE=$4 node $W/offener-stand.mjs $3 $1 > $1/log 2>&1
