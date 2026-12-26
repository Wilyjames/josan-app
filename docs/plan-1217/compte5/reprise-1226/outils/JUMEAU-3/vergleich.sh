#!/bin/bash
# les rouges de la série, rejoués sur la page d'avant mes moteurs
S=${S:-/tmp/claude-0/s/909545301215/scratchpad}; c=d7007a12b8b; cd $S/v-$c/docs/plan-1217/planspiel-direkt-1223/seite; export PS_DIREKT=$S/w-$c/o PS_APP_DATEN=$S/w-$c/daten.json PS_BILDER=$S/bild; : > $S/vergleich.log
for B in 390 1440; do export PS_NUR=$B; for t in $(grep ' ROT ' $S/abn-$B.log | cut -d' ' -f1); do [ -f abnahme/$t.mjs ] || { echo "$t $B neu" >> $S/vergleich.log; continue; }; timeout 600 node abnahme/$t.mjs > $S/alt-$t-$B.log 2>&1; echo "$t $B ALT $(grep -v '^$' $S/alt-$t-$B.log | tail -1 | cut -c1-400)" >> $S/vergleich.log; done; done; echo fin >> $S/vergleich.log
