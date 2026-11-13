#!/bin/bash
# usage : REPO=<worktree de la tête à poser> poser.sh <staging|production> <liste.txt (un nom de fichier de migration par ligne, ordre des numéros)>
# Pose chaque migration par l'outil du dépôt, arrêt au premier code non nul. Staging d'abord, puis prod.
W="$1"; LISTE="$2"; L="${LOGS:-/tmp/pose-logs}/pose-$W"; mkdir -p "$L"; cd "${REPO:?}" || exit 9
while read -r f; do
  n=$(basename "$f" | cut -c1-14)
  node scripts/v10/balayage/migration-anwenden.mjs "$W" "supabase/migrations/$f" --anwenden > "$L/$n.log" 2>&1; rc=$?
  echo "$n rc=$rc"; [ $rc -ne 0 ] && { echo "ARRET sur $n"; tail -15 "$L/$n.log"; exit 1; }
done < "$LISTE"
echo "POSE $W FINIE"
