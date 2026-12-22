#!/bin/bash
# usage: allume.sh <nom-paquet> cle1 cle2 ...   -> staging, smoke, prod, smoke
S=${S:?définir S = ton dossier de travail}; B=$S/bus/docs/plan-1217/outils/coord
P=$1; shift
J=$(python3 -c "import sys,json;print(json.dumps({k:'an' for k in sys.argv[1:]}))" "$@")
for R in sbiwnyrmfroabvnbjslj uvtruhrykxkvjutbzkup; do
  r=$(node $B/qfull.mjs $R "update public.app_config set value = value || '$J'::jsonb where key='read_from' returning (select count(*) from jsonb_each_text(value) where value='an')" | tail -1)
  sleep 3
  a=$(node $B/qfull.mjs $R "$(cat $B/smoke.sql)" | grep -o '"ok":true' | wc -l)
  b=$(node $B/qfull.mjs $R "$(cat $B/smoke3.sql)" | grep -o '"ok":true' | wc -l)
  echo "$(date -u +%H:%MZ) $P $R n=$# $r smoke=$a/$b"
  if [ "$a" != 4 ] || [ "$b" != 4 ]; then echo "ARRET smoke $R"; exit 1; fi
done
