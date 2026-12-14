#!/bin/bash
# usage: poser.sh monde fichier...
cd ${WT:-/home/user/wt-p2}; L=/home/user/pose/pose2-$1-1214.log; m=$1; shift
for f in "$@"; do
  d=$(node scripts/v10/balayage/migration-anwenden.mjs $m supabase/migrations/$f 2>&1)
  if echo "$d" | grep -q "NE LA REJOUE PAS"; then echo "STOP déjà appliquée $f"; exit 1; fi
  echo "$d" | grep -q "RIEN N'A ÉTÉ ÉCRIT" || { echo "STOP essai $f"; echo "$d"|tail -5; exit 1; }
  echo "=== $f $(date -u +%T)" >>$L
  o=$(node scripts/v10/balayage/migration-anwenden.mjs $m supabase/migrations/$f --anwenden 2>&1); echo "$o" >>$L
  echo "$o" | grep -q "inscrit dans supabase_migrations.schema_migrations, et relu" || { echo "STOP pose $f"; echo "$o"|tail -12; exit 1; }
  echo "OK $f $(echo "$o" | grep -ciE 'AVERTISSEMENT|WARNING') avert."
done
