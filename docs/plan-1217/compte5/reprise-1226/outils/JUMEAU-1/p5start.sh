#!/bin/bash
X=/tmp/claude-0/s/992484331454/scratchpad; cd $X/j1; pkill -9 -f "node pilot5.mjs"; rm -f pilot5.log; rm -rf tmp5p; mkdir tmp5p; cp pilot4.mjs pilot5.mjs
(WELT=$2 PORT=7715 KARTE=${KK:-$X/j1/karte5.tsv} DIST=$X/j1/${1:-dist14} BANK_TMP=$X/j1/tmp5p setsid nohup node pilot5.mjs > pilot5.log 2>&1 < /dev/null &); for i in $(seq 50); do grep -q "pilot prêt\|rror" pilot5.log && break; sleep 2; done; grep -m3 "rror\|prêt" pilot5.log | cut -c1-300
