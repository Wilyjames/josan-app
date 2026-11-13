#!/bin/bash
# build avec la VRAIE borne (adresses fausses du banc), compte assets/, efface dist ; sortie : "N rc"
cd "$1" || exit 9
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY VITE_SUPABASE_URL_PRODUKTION=https://bank.supabase.co VITE_SUPABASE_KEY_PRODUKTION=x VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=x timeout 900 node node_modules/vite/bin/vite.js build > ~/runs/build-last.log 2>&1
rc=$?
n=$(ls dist/assets 2>/dev/null | wc -l)
m=$(grep -oE "assets/ hat [0-9]+ Dateien" ~/runs/build-last.log | head -1)
S="$1"; rm -rf "${S:?}/dist"
echo "assets=$n rc=$rc $m"
