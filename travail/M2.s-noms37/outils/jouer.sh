#!/bin/bash
# usage: jouer.sh <arbre> <log> <bancs...>
S=${S:?mettre S=<ton scratchpad> ; y copier piege/ (git archive 497c453ffc scripts/profils-1111) et les listes}
A=$1; LOG=$2; shift 2
cd "$A" && TZ=Europe/Berlin env -u CHROME_PATH -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_KEY -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING bash $S/piege/scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run "$@" > "$LOG" 2>&1
echo "rc=$?" >> "$LOG"
