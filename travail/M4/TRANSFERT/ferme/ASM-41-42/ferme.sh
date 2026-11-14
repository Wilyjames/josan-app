#!/bin/bash
# ferme de bancs : $1 = worktree, paquets de 500
WT=$1; OUT=~/ferme/$(basename $WT)-$(git -C $WT rev-parse --short HEAD); mkdir -p $OUT; cd $WT
export TZ=Europe/Berlin; UNSET=$(env | grep -o "^VITE_SUPABASE[A-Z_]*" | sed "s/^/-u /" | tr "\n" " ")
env $UNSET npx vitest list --filesOnly 2>/dev/null | grep -v '^$' > $OUT/fichiers.txt
split -l 500 $OUT/fichiers.txt $OUT/paquet-
for p in $OUT/paquet-*; do
  env $UNSET npx vitest run $(cat $p) > $p.log 2>&1; echo "$(basename $p) exit=$?" >> $OUT/resume.txt
done
echo FINI >> $OUT/resume.txt
