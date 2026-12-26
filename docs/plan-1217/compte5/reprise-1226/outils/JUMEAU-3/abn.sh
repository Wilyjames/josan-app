#!/bin/bash
# abn.sh <breite> <test…> : Abnahme-Proben an der gebauten Seite, Ergebnis in abn-<breite>.log
S=${S:-/tmp/claude-0/s/909545301215/scratchpad}; B=$1; shift; cd $S/seite/docs/plan-1217/planspiel-direkt-1223/seite; export PS_NUR=$B PS_DIREKT=$S/${W:-seite-w}/o PS_APP_DATEN=$S/${W:-seite-w}/daten.json PS_BILDER=$S/bild
for t in "$@"; do timeout 900 node abnahme/$t.mjs > $S/abn-$t-$B.log 2>&1; r=$?; grep -q "in Ordnung" $S/abn-$t-$B.log && ! grep -q FEHLER $S/abn-$t-$B.log && e=GRUEN || e=ROT; echo "$t $B rc $r $e $(tail -1 $S/abn-$t-$B.log | cut -c1-300)" >> $S/abn-$B.log; done; echo fin >> $S/abn-$B.log
