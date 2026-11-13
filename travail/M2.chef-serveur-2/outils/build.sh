#!/bin/bash
# build.sh <worktree> <tag> : build local, adresses factices, mesure index gzip
cd "$1" || exit 1
rm -rf "${1:?}/dist"
env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING \
  -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY -u VITE_SUPABASE_ANON_KEY VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=factice-banc \
  npx vite build > "/home/user/s71c/build-$2.log" 2>&1; echo "rc=$?"
echo "assets: $(ls dist/assets | wc -l)"
for f in dist/assets/index-*.js dist/assets/geteilt*.js; do [ -f "$f" ] && echo "$(basename $f) brut=$(wc -c <$f) gzip=$(gzip -9c $f | wc -c)"; done
