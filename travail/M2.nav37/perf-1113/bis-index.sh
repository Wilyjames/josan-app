#!/usr/bin/env bash
# usage: bis-index.sh <sha> -> taille gzip (Ko) du chunk index et de geteilt, build dans /home/user/wt/bis
S=/tmp/claude-0/-home-user-josan-app/5d3abf5c-f5f0-5073-8e1f-e61e87fe8ce6/scratchpad; W=/home/user/wt/bis; H=$1
cd /home/user/josan-app; [ -d $W ] || git worktree add -q --detach $W $H; cd $W; git checkout -q --detach $H; git clean -qfdx -e node_modules >/dev/null
if cmp -s package-lock.json /home/user/josan-app/package-lock.json; then [ -e node_modules ] || ln -s /home/user/josan-app/node_modules node_modules; else echo "$H lock différent"; exit 2; fi
O=/tmp/bis-dist; rm -rf "${O:?}"; env -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY -u VITE_SUPABASE_ANON_KEY VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=sb_publishable_banc_ohne_prod VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_KEY_STAGING=sb_publishable_banc_ohne_prod node node_modules/vite/bin/vite.js build --outDir $O --emptyOutDir >/dev/null 2>&1 || { echo "$H BUILD ECHEC"; exit 3; }
r(){ f=$(ls $O/assets/$1-*.js 2>/dev/null | grep -E "/$1-[A-Za-z0-9_-]{8}\.js$" | head -1); [ -n "$f" ] && echo $(( $(gzip -c $f | wc -c)/1024 )) || echo 0; }
echo "$(git rev-parse --short=10 HEAD) index=$(r index) geteilt=$(r geteilt) App=$(r App) stil=$(r stil)"
