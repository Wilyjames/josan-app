S=/tmp/claude-0/s/982755148180/scratchpad
bau() { cd $1; rm -rf /tmp/verg/$2; mkdir -p /tmp/verg
NODE_ENV=production VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon npx vite build --outDir /tmp/verg/$2 --emptyOutDir > /tmp/verg/$2.txt 2>&1; echo "$2 $? $(date +%T)"; }
bau $S/wt-alt alt; bau $S/wt-hotma jetzt
