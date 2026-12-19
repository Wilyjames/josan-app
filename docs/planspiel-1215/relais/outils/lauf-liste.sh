#!/bin/bash
# Lance une liste de bancs, un fichier à la fois. Usage : lauf-liste.sh <arbre> <liste> <fuseau> <nom>
# Journal : $S/lauf-<nom>-<fuseau>.log ; échec complet : $S/echec-<nom>-<fichier>-<fuseau>.log
S=/tmp/claude-0/s/467241824141/scratchpad
W=$1; L=$2; tz=$3; nom=$4; tzn=${tz//\//-}; out=$S/lauf-$nom-$tzn.log
cd "$W" || exit 2
echo "arbre: $W HEAD $(git rev-parse --short=10 HEAD) $(date -u +%H:%M:%S)" > $out
while read f; do
  [ -z "$f" ] && continue
  r=$(TZ=$tz timeout 2700 npx vitest run "$f" --maxWorkers=1 2>&1); rc=$?
  echo "== $f rc=$rc" >> $out
  echo "$r" | grep -E 'failed|skipped|:: *$|Tests ' >> $out
  if [ $rc -ne 0 ]; then n=$(basename "$f"); echo "$r" > $S/echec-$nom-$n-$tzn.log; fi
done < "$L"
echo "FIN $(date -u +%H:%M:%S)" >> $out
