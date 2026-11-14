#!/bin/bash
F=$(dirname "$0"); cd "$F/wt"
export TZ=Europe/Berlin
env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY npx vitest list --filesOnly 2>/dev/null | grep -E '\.(test|spec)\.' > $F/fichiers.txt
wc -l < $F/fichiers.txt
rm -f $F/paquet_*; split -l 500 $F/fichiers.txt $F/paquet_
for p in $F/paquet_*; do
  n=$(basename $p)
  env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY npx vitest run $(cat $p) > $F/res_$n.log 2>&1
  echo "$n exit=$?"; grep -E 'Test Files|Tests ' $F/res_$n.log | tail -2
  grep -E '^ FAIL ' $F/res_$n.log | sed -E 's/^ FAIL +(\|[^|]*\| )?//; s/ .*//' | sort -u > $F/rouges_$n.txt; echo "  rouges: $(wc -l < $F/rouges_$n.txt)"
done
echo FIN
