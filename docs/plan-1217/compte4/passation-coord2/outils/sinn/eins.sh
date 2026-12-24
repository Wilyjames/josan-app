#!/bin/bash
# eins.sh : alle vier Ordner zusammenführen und bauen (bau-eins)
S=/tmp/claude-0/s/431028195639/scratchpad; cd $S/sinn; set -e
for q in jetzt karte sim voraus; do bash in-eins.sh $S/sinn/bau-$q $q "Stand $q $(date +%H:%M)" > /dev/null; done
cd eins; git checkout -q -B probe jetzt; for z in karte sim voraus; do git -c user.name=COMPTE2 -c user.email=compte2@bus merge --no-edit -q $z || { echo "KONFLIKT $z"; git status --short | grep '^U\|^AA'; exit 1; }; done; git log --oneline -1; bash $S/sinn/aus-eins.sh probe $S/sinn/bau-eins
