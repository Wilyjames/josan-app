#!/bin/bash
S=$(dirname "$0"); cd "$S/../porte2"; export TZ=Europe/Berlin
cd "$S" && rm -f fam_* src_* res_* ; split -l 500 familles.txt fam_ ; split -l 15 sources.txt src_ ; cd "$S/../porte2"
for p in $S/fam_*; do n=$(basename $p); env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY npx vitest run $(cat $p) > $S/res_$n.log 2>&1; echo "$n exit=$? $(grep -E 'Test Files' $S/res_$n.log | tail -1)"; done
for p in $S/src_*; do n=$(basename $p); env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY npx vitest related --run --passWithNoTests $(cat $p) > $S/res_$n.log 2>&1; echo "$n exit=$? $(grep -E 'Test Files' $S/res_$n.log | tail -1)"; done
grep -h '^ FAIL ' $S/res_*.log | sed -E 's/^ FAIL +(\|[^|]*\| )?//; s/ .*//' | sort -u > $S/rouges.txt; echo "FIN rouges=$(wc -l < $S/rouges.txt)"
