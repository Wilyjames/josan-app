#!/usr/bin/env bash
# usage: run-lots.sh <arbre> <dossier-sortie> <fichier-liste>...
S=${S:?}   # dossier de travail : y mettre piege/scripts/profils-1111/ (git archive fe84f2af50 scripts/profils-1111)
T=$1; O=$2; shift 2; mkdir -p "$O"; cd "$T" || exit 1
for L in "$@"; do n=$(basename "$L")
  [ -s "$O/$n.json" ] && continue
  env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING TZ=Europe/Berlin \
    PIEGE_LOG="$O/$n.piege.log" bash $S/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run $(cat "$L") --reporter=json --outputFile="$O/$n.json" --maxWorkers=4 > "$O/$n.out" 2>&1
  echo "$n rc=$? $(grep -a 'tentatives sortantes' "$O/$n.out" | tail -1)" >> "$O/journal.txt"
done
echo FINI >> "$O/journal.txt"
