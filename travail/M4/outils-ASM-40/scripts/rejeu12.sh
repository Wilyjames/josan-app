#!/bin/bash
F=$(dirname "$0"); cd "$F/wt"
for p in aa ab; do
  TZ=Europe/Berlin env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION bash scripts/profils-1111/lanceur-sur.sh node node_modules/vitest/vitest.mjs run --maxWorkers=2 $(cat $F/paquet_$p.v3) > $F/res3_paquet_$p.log 2>&1; echo "exit=$?" >> $F/res3_paquet_$p.log
  grep -E '^ FAIL ' $F/res3_paquet_$p.log | sed -E 's/^ FAIL +(\|[^|]*\| )?//; s/ .*//' | sort -u > $F/rouges3_paquet_$p.txt
  echo "paquet_$p $(grep -E 'Test Files' $F/res3_paquet_$p.log | tail -1) $(grep sortantes $F/res3_paquet_$p.log)"; cat $F/rouges3_paquet_$p.txt
done
