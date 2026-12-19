#!/bin/bash
# build factice d'un arbre : aucune adresse Supabase réelle, puis compte des assets et des hôtes
wt=$1; n=$2; S=/tmp/claude-0/s/467241824141/scratchpad
cd $wt || exit 1
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY VITE_SUPABASE_URL_PRODUKTION="https://faux.supabase.co" VITE_SUPABASE_KEY_PRODUKTION="sb_publishable_banc_ohne_prod" VITE_SUPABASE_URL_STAGING="https://faux.supabase.co" VITE_SUPABASE_KEY_STAGING="sb_publishable_banc_ohne_prod" npx vite build --outDir $S/dist-$n --emptyOutDir > $S/build-$n.log 2>&1; echo "rc=$?"
tail -2 $S/build-$n.log
echo "commit: $(git rev-parse --short=10 HEAD) propre: $(git status --porcelain | wc -l)"
echo "assets: $(find $S/dist-$n/assets -type f | wc -l)"
echo "fichiers avec un hôte réel: $(grep -rlo '[a-z0-9]\{20\}\.supabase\.co' $S/dist-$n | wc -l)"
grep -rhoE 'https://[a-z0-9.-]*supabase\.co' $S/dist-$n | sort | uniq -c
