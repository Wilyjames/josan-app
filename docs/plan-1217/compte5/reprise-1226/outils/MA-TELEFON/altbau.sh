# altbau.sh <baum> <dist>
cd __SCRATCH__/$1; [ -e node_modules ] || ln -s __SCRATCH__/josan/node_modules node_modules
sed "s#/josan/vite#/$1/vite#;s#dist-t1.cache#$2.cache#" __SCRATCH__/dist-t1.vite.mjs > __SCRATCH__/$2.vite.mjs
F=$(grep -oE 'const FAKE *= *"[^"]+"' __SCRATCH__/josan/scripts/planspiel-abnahme-1222/bank.mjs | cut -d'"' -f2)
echo fake $F
NODE_ENV=production VITE_SUPABASE_URL_STAGING=$F VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon npx vite build --config __SCRATCH__/$2.vite.mjs --outDir __SCRATCH__/$2 --emptyOutDir 2>&1 | tail -5
grep -lE "https://[a-z0-9]{20}\.supabase\.co" __SCRATCH__/$2/assets/*.js | head -3
