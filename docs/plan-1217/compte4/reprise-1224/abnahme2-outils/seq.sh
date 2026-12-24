#!/bin/bash
# seq.sh <dir> <n0> <datei…> : legt die Schritte nacheinander ein ; Antwort in out-N.txt
D=$1; mkdir -p $D; n=$2; shift 2; for f in "$@"; do cp $f $D/x.js; mv $D/x.js $D/in-$n.js; while [ ! -f $D/out-$n.txt ]; do sleep 1; done; n=$((n+1)); done
