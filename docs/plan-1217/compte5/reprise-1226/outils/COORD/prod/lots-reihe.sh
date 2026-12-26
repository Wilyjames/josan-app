#!/bin/bash
# lots-reihe.sh : arbeitet die Datei reihe.txt ab, ein Los nach dem anderen (sha|zweig|satz). Neue Zeilen dürfen jederzeit dazu.
S=/tmp/claude-0/s/982755148180/scratchpad; L=$S/prod/lots; Q=$L/reihe.txt; D=$L/fertig.txt; touch $Q $D
while pgrep -f "prod/lot-pose.sh" >/dev/null; do sleep 3; done
while true; do
  Z=$(grep -vxFf $D $Q | grep -v '^#' | grep '|' | head -1); [ -n "$Z" ] || break
  IFS='|' read -r SHA N T <<< "$Z"
  echo "$(date +%H:%M:%S) START $N $SHA"; bash $S/prod/lot-pose.sh "$SHA" "$N" "$T" > $L/$N.txt 2>&1; c=$?
  echo "$Z" >> $D; tail -1 $L/$N.txt | cut -c1-200
  [ $c -eq 0 ] || { echo "HALT bei $N (Code $c)"; exit $c; }
done
echo "REIHE LEER $(date +%H:%M:%S)"
