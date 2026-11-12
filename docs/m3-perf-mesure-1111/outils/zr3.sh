for k in VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_URL_STAGING VITE_SUPABASE_URL; do export $k=http://127.0.0.1:9; done
for k in VITE_SUPABASE_KEY_PRODUKTION VITE_SUPABASE_KEY_STAGING VITE_SUPABASE_ANON_KEY; do export $k=bidon; done
filtre(){ for f in "$@"; do case "$f" in *browser*) continue;; esac; grep -qE "playwright|chromium|createServer|execFileSync|execSync|spawn|boot-bank" "$f" || echo "$f"; done; }
run(){ w=$1; shift; cd /home/user/wt-$w; L=$(filtre "$@"); echo "=== $w : $L"; timeout 1200 npx vitest run $L 2>&1 | grep -E "×|FAIL|Test Files|Tests " | head -30; }
cd /home/user/wt-stamm; run stamm src/modules/stammdaten/__tests__/perf-stamm-1111/module.test.js src/__tests__/audit-e2/aud-x-002-akte-verlauf-periode.test.js
cd /home/user/wt-rendu; run rendu $(find src/modules/gemeinsam -name '*.test.*') src/__tests__/ui-bilanz-qm-breite.test.jsx src/__tests__/mein-konto-ein-band.test.jsx
ps aux | grep -E "chrom" | grep -v grep | wc -l
echo FIN
