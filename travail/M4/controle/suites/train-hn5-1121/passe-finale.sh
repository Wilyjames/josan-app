#!/usr/bin/env bash
# PASSE FINALE train HN5 (m8/nuit-hotfix-n5-1121 @0d7d3389d3 = a40ebf91e2 + m6/hn5-fix-1121 (relance 08:1xZ ; avant 4aa1f13b7c)) — usage : passe-finale.sh <N> (tranche N/8) | passe-finale.sh piege
# À lancer à la racine d'un worktree propre sur la tête annoncée, dist déjà bâti (adresses fausses).
# Hors piège, les 3 gardes de lanceur (parcours-015 x2 schirm + garde, verw-c-sondes) refusent de partir : leur verdict est la passe « piege ».
# UNE tranche à la fois par machine (les bancs lents dépassent 20 s sous double charge).
set -u
FAUX=(-u SUPABASE_ACCESS_TOKEN -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u CHROME_PATH
  VITE_SUPABASE_URL_PRODUKTION=https://prod.invalid VITE_SUPABASE_KEY_PRODUKTION=faux
  VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=faux)
GARDES=(src/__tests__/parcours-015-1111 src/__tests__/profils-1111/verw-c-sondes.rouge.test.js)
git rev-parse HEAD^{tree}
if [ "$1" = piege ]; then
  env -u SUPABASE_ACCESS_TOKEN -u CHROME_PATH SONDES_DIST=$PWD/dist scripts/profils-1111/lanceur-sur.sh \
    node node_modules/vitest/vitest.mjs run --maxWorkers=2 "${GARDES[@]}"
else
  env "${FAUX[@]}" node node_modules/vitest/vitest.mjs run --maxWorkers=2 --shard="$1"/8
fi
