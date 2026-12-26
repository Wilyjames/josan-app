#!/bin/bash
# Seite des Arbeitsordners bauen und in dist17 legen, dann Stadt gegen Lage messen
X=/tmp/claude-0/s/992484331454/scratchpad; bash $X/j1/bau-r.sh > $X/j1/bau-r.log 2>&1 || { tail -5 $X/j1/bau-r.log; exit 1; }
for f in $(cd $X/rbr/o; ls | grep -E '^(.*\.webp|buehne-.*\.js|direkt-.*\.js|ps-.*\.css|stadt\.html|direkt\.html|kern-.*\.js)$'); do cp $X/rbr/o/$f $X/j1/dist17/planspiel-fassung/; done
[ -n "$NUR_BAU" ] || BANK_TMP=$X/j1/tmp6 timeout 300 node $X/ruhe/docs/plan-1217/planspiel-direkt-1223/seite/abnahme/gleiche-zahlen-lage.mjs /home/user/josan-app $X/j1/dist17 $X/j1/karte3.tsv 2>&1 | grep -v "^\[bank\]"
