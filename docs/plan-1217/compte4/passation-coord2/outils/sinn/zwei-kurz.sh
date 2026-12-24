#!/bin/bash
S=/tmp/claude-0/s/431028195639/scratchpad; B=$S/sinn/lauf-zwei; cd $B; export JOSAN_APP=$S/wt-geste ZEIT=420
for t in "test-26-tage 1440" "test-29-leiste 390" "test-26-tage 390" "test-29-leiste 1440"; do set -- $t; bash $S/sinn/eine.sh $1.mjs $2 h96im $B zwei 2>&1 | tail -4; done; echo ENDE
