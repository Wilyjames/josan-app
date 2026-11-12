#!/bin/bash
# lauf.sh <dist> <tag> : 3 rôles × 5 écrans, un démarrage à froid par case
S=/tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad
cd /home/user/wt-perf
mkdir -p "$S/res-$2"
for r in einsatzleiter verwaltung chefin; do
 for sc in "team:anker:dispoteam.kopf" "stamm:view:stamm" "material:view:material" "plan:view:plan" "lohn:view:lohnauto"; do
  n=${sc%%:*}; p=${sc#*:}
  TZ=Europe/Berlin node scripts/r33/boot-bank/bank.mjs --dist "$1" --rollen $r --cpu 4 --vor-klick-ms 10000 --pfad "$p" --json "$S/res-$2/$r-$n.json" > "$S/res-$2/$r-$n.log" 2>&1
 done
done
echo FERTIG
