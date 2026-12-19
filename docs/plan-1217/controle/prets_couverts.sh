#!/bin/bash
# Usage : prets_couverts.sh SHA_TRAIN — chaque lot PRÊT de PRETS.md (dernier sha par branche) doit être
# dans la prod (PROD-SHA), dans l'essai ou dans le train donné. Sort 1 s'il en reste DEHORS.
T=$1; P=$(head -1 docs/plan-1217/PROD-SHA*); E=${ESSAI:-$(git rev-parse origin/reprise/pose-1218-n-essai)}
grep -E 'PRÊT' docs/plan-1217/PRETS.md | grep -oE '(c3|reprise)/[A-Za-z0-9._-]+ @[0-9a-f]{7,40}' | awk '{d[$1]=$2} END{for(b in d) print b, d[b]}' | sort |
while read b s; do s=${s#@}
  git merge-base --is-ancestor $s $P 2>/dev/null && continue
  git merge-base --is-ancestor $s $E 2>/dev/null && continue
  git merge-base --is-ancestor $s $T 2>/dev/null && continue
  echo "DEHORS $b $s"; done > /tmp/prets_dehors.$$
cat /tmp/prets_dehors.$$; n=$(wc -l < /tmp/prets_dehors.$$); rm -f /tmp/prets_dehors.$$
[ "$n" = 0 ] && echo "OK : tous les PRÊT sont couverts" || { echo "REFUS : $n lot(s) PRÊT hors prod/essai/train"; exit 1; }
