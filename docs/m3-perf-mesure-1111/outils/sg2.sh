cd /home/user/wt-sg
lauf(){ echo "=== $1 [$2]"; PIEGE_LOG=/tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad/piege/sg2-$(basename $1).log SONDE="$1" SONDE_ARGS="$2" bash /tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad/piege/lanceur-sur.sh timeout 900 npx vitest run src/__tests__/sondes-garde/sonde-lauf.test.js 2>&1 | grep -E "×|FAIL|Test Files|Tests |tentatives|CONNECT|HTTP |UPGRADE|refus|expected|rouges" | head -12; rm -rf /home/user/wt-sg/dist; sleep 2; echo "chrome restants : $(ps aux | grep -i chrom | grep -v grep | wc -l)"; }
lauf scripts/css-mobil/bureau-ziel-44.mjs "@BASIS /tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad/sg-out2/bz44.json"
lauf scripts/css-mobil/ma-c2-suche.cjs "@BASIS /tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad/sg-out2/c2"
lauf scripts/maquette/team-breiten.mjs "/tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad/sg-out2/breiten"
echo "=== lecteurs"
L=$(grep -rlE "scripts/(css-mobil|maquette)/" src --include='*.test.*' | grep -v sondes-garde | while read f; do grep -qE "playwright|chromium|createServer|boot-bank" $f || echo $f; done)
env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING timeout 900 npx vitest run $L 2>&1 | grep -E "×|FAIL|Test Files|Tests " | head
echo FIN
