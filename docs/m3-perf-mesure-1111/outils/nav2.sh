# nav2.sh <arbre> <test> : garde vérifiée, lanceur-piège M2 (env -u des VITE_SUPABASE_* + proxy refusant tout), clés bidon, vitest seul.
cd "$1" || exit 9
git merge-base --is-ancestor 6dfaaf9adb HEAD && echo "GARDE-OK $(git rev-parse --short HEAD)" || { echo "PAS DE GARDE — arrêt"; exit 8; }
rm -rf /tmp/dispoteam-p047-team-dist /tmp/perf-stamm-1111-dist "${1:?}/dist"
PIEGE_LOG=$S/piege/$(basename $1)-$(basename $2 .test.js).log bash $S/piege/lanceur-sur.sh env VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_ANON_KEY=bidon \
  timeout 900 npx vitest run "$2" 2>&1 | grep -E "GARDE|tentatives|×|Test Files|Tests |^ +[0-9]+ (HTTP|CONNECT|UPGRADE)|resolved to"
rm -rf /tmp/dispoteam-p047-team-dist /tmp/perf-stamm-1111-dist "${1:?}/dist"
sleep 3; echo "chrome restants : $(ps aux | grep -i chrom | grep -v grep | wc -l)"
