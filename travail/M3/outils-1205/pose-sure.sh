#!/usr/bin/env bash
# pose-sure.sh <monde> <liste> : pose fichier par fichier ; sur échec, n'avance qu'après relecture de schema_migrations
W=$1; LISTE=$2; S=$(dirname "$0"); cd ${WT:-/home/user/wt-t54} || exit 9
present(){ local v=$1 r; for k in 1 2 3 4 5 6; do r=$(node scripts/v10/balayage/sql-mondes.mjs $W "begin transaction read only; select count(*) n from supabase_migrations.schema_migrations where version='$v'; rollback;" 2>/dev/null | tr -d '\n ' | grep -oE '"n":[0-9]+' | cut -d: -f2); [ -n "$r" ] && { echo $r; return; }; timeout 15 tail -f /dev/null; done; echo "?"; }
while read -r f; do
  v=$(echo $f | cut -c1-14)
  for essai in 1 2 3 4; do
    p=$(present $v); [ "$p" = "?" ] && { echo "$v ARRET : état illisible"; exit 3; }
    [ "$p" = 1 ] && { echo "$v posée ($(date -u +%T)Z, essai $essai)"; break; }
    node scripts/v10/balayage/migration-anwenden.mjs "$W" "supabase/migrations/$f" --anwenden > "$S/pose-$W-$v-$essai.log" 2>&1; rc=$?
    echo "$v essai $essai rc=$rc $(date -u +%T)Z"
    [ $rc -ne 0 ] && { grep -q "502\|503\|504\|Bad gateway" "$S/pose-$W-$v-$essai.log" || { echo "$v ARRET erreur non réseau"; tail -8 "$S/pose-$W-$v-$essai.log"; exit 1; }; timeout 20 tail -f /dev/null; }
  done
  [ "$(present $v)" = 1 ] || { echo "$v ARRET : non posée après 4 essais"; exit 2; }
done < "$LISTE"
echo "POSE $W FINIE"
