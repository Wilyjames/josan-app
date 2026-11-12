S=/tmp/claude-0/-home-user-josan-app/0f490477-1fca-50e1-ac17-e4860fbb3afd/scratchpad
for w in team plan rendu double sg; do cd /home/user/wt-$w
  git merge-base --is-ancestor 6dfaaf9adb HEAD || { echo "$w PAS DE GARDE"; continue; }
  : > $S/nav-$w.txt; : > $S/non-$w.txt
  while read f; do [ -f "$f" ] || continue; if grep -qE "playwright|chromium" "$f"; then echo "$f" >> $S/nav-$w.txt; else echo "$f" >> $S/non-$w.txt; fi; done < $S/les-$w.txt
  echo "=== $w @$(git rev-parse --short HEAD) : $(wc -l < $S/non-$w.txt) sans navigateur, $(wc -l < $S/nav-$w.txt) navigateur"
  [ -s $S/non-$w.txt ] && env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL -u VITE_SUPABASE_KEY \
     timeout 1800 npx vitest run $(cat $S/non-$w.txt) 2>&1 | grep -E "×|FAIL|Test Files|Tests " | head -20
  while read f; do echo "--- nav $f"; PIEGE_LOG=$S/piege/r34-$w-$(basename $f).log bash $S/piege/lanceur-sur.sh timeout 900 npx vitest run "$f" 2>&1 | grep -E "×|FAIL|Test Files|Tests |tentatives|CONNECT|HTTP |UPGRADE" | head -8; rm -rf "/home/user/wt-$w/dist" /tmp/dispoteam-p047-team-dist /tmp/perf-stamm-1111-dist; done < $S/nav-$w.txt
  echo "chrome restants : $(ps aux | grep -i chrom | grep -v grep | wc -l)"
done; rm -rf /home/user/josan-app/dist; echo FIN
