#!/bin/bash
# Troisième tour de la chaîne LAUF 4, codes de sortie en clair, puis les deux portes.
H=/tmp/claude-0/-home-user-josan-app/b01d57db-6dac-5126-bca0-65666101f4b5/scratchpad/hotfix/ca85
O=$H/kette3; rm -rf "$O"; mkdir -p "$O"
cd $H/W || exit 9
abdruck() { for f in docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md src/lib/echtzeitKarte.js; do echo "$f $(sha256sum < $f | cut -c1-16)"; done; for f in docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json; do echo "$f $(sha256sum < $f | cut -c1-16)"; done; }
abdruck > $O/vor.txt
node scripts/echtzeit-karte.mjs > $O/1-echtzeit.log 2>&1; echo "echtzeit-karte rc=$?" >> $O/codes.txt
node scripts/v10/lauf4/leser-anker-poser.mjs > $O/2-poser.log 2>&1; echo "leser-anker-poser rc=$?" >> $O/codes.txt
node scripts/v10/lauf4/liens.mjs > $O/3-liens.log 2>&1; echo "liens rc=$?" >> $O/codes.txt
node scripts/v10/lauf4/liens.mjs --plan > $O/4-liens-plan.log 2>&1; echo "liens --plan rc=$?" >> $O/codes.txt
node scripts/v10/loi/wortlaut-abdeckung.mjs > $O/5-wortlaut.log 2>&1; echo "wortlaut-abdeckung rc=$?" >> $O/codes.txt
n=0
while :; do
  n=$((n+1))
  node scripts/v10/lauf4/kontrollen.mjs > $O/6-kontrollen-$n.log 2>&1; rc=$?
  echo "kontrollen passage $n rc=$rc : $(grep -o '[0-9]* fichier(s) réécrit(s)' $O/6-kontrollen-$n.log)" >> $O/codes.txt
  grep -q " 0 fichier(s) réécrit(s)" $O/6-kontrollen-$n.log && break
  [ $n -ge 5 ] && { echo "kontrollen : pas de point fixe en 5 passages" >> $O/codes.txt; break; }
done
abdruck > $O/nach.txt
node scripts/v10/lauf4/liens.mjs --plan --controle > $O/porte1.log 2>&1; echo "porte liens --plan --controle rc=$?" >> $O/codes.txt
node scripts/v10/lauf4/refus-motif-leer.mjs > $O/porte2.log 2>&1; echo "porte refus-motif-leer rc=$?" >> $O/codes.txt
echo FIN >> $O/codes.txt
