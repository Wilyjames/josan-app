#!/bin/bash
# Guetteur d2 : réveil au premier mouvement sur les branches surveillées, sinon au bout de 25 min.
cd /home/user/josan-app
BRANCHES="pose-train23 fonte-train23 lot-gate-sweep-0 t15-mesure-etapes lot-mesures-qm-train3 sim5-kw45-deblocage sim5-korrektur-lohn lot-verwaltung-persistenz"
snap() {
  for b in $BRANCHES; do git rev-parse -q --verify "origin/$b" 2>/dev/null || echo "absent-$b"; done
}
AVANT=$(snap)
FIN=$((SECONDS+1500))
while [ $SECONDS -lt $FIN ]; do
  sleep 60
  git fetch origin --prune -q 2>/dev/null
  APRES=$(snap)
  if [ "$APRES" != "$AVANT" ]; then
    echo "MOUVEMENT DÉTECTÉ :"
    paste <(echo "$AVANT") <(echo "$APRES") | awk '$1!=$2{print}'
    for b in $BRANCHES; do echo "origin/$b -> $(git log origin/$b --oneline -1 2>/dev/null)"; done
    exit 0
  fi
done
echo "BATTEMENT 25 MIN : aucun mouvement sur $BRANCHES"
