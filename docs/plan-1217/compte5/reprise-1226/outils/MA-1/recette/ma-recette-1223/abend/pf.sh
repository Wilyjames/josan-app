#!/bin/bash
# pf.sh <name> <port>
SP=/tmp/claude-0/s/053264261257/scratchpad; cd $SP; mkdir -p of-$1; rm -f of-$1/pf-*.txt; i=0
for l in '["schicht","frei"]' '["nacht","fahrer"]' '["sakra","chauffeur"]'; do i=$((i+1)); sed "s#__L__#$l#;s#__O__#$SP/of-$1/pf-$i.txt#" pf.js > pf-$i-$1.js; (curl -s --noproxy '*' --max-time 1700 --data-binary @pf-$i-$1.js http://127.0.0.1:$2/ > pf-$i-$1.out 2>&1) & done; wait; cat pf-?-$1.out
