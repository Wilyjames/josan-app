#!/usr/bin/env bash
# usage: wt.sh <nom> <sha>  -> /home/user/wt/<nom> avec node_modules (lien si lock identique) et dist factice
set -e; N=$1; H=$2; R=/home/user/josan-app; W=/home/user/wt/$N
cd $R; [ -d "$W" ] || git worktree add -q --detach "$W" "$H"
cd "$W"; test "$(git rev-parse HEAD)" = "$(git rev-parse $H)"
if cmp -s package-lock.json $R/package-lock.json; then [ -e node_modules ] || ln -s $R/node_modules node_modules; else [ -d node_modules ] || npm ci --silent --ignore-scripts; fi
if [ ! -f dist/index.html ]; then env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY -u VITE_SUPABASE_ANON_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_banc_ohne_prod VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_KEY_STAGING=sb_publishable_banc_ohne_prod npm run build --silent >/dev/null 2>&1 || echo "BUILD ECHEC $N"; fi
echo "wt $N prêt @$(git rev-parse --short=10 HEAD)"
