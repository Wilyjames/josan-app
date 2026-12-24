#!/bin/bash
# m.sh <dir> <n> <datei|-> [cols]
D=$1; if [ "$3" = - ]; then cat > $D/x.js; else cp $3 $D/x.js; fi; mv $D/x.js $D/in-$2.js; for i in $(seq 1 580); do [ -f $D/out-$2.txt ] && break; sleep 1; done; cut -c1-${4:-1500} $D/out-$2.txt
