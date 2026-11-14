#!/bin/bash
# Ferme 40 par le bas, à partir du n°4 ; lit le fichier M3 avant chaque paquet, s'arrête au croisement.
F=$(dirname "$0"); export TZ=Europe/Berlin
L="aa ab ac ad ae af ag ah ai aj ak al am an ao ap aq"
i=0; for n in $L; do i=$((i+1)); [ $i -lt 4 ] && continue
  (cd ~/bus && git pull -q 2>/dev/null)
  M=~/bus/travail/M3/fermes/40-18dd8c5534.md
  if [ -f "$M" ] && grep -qE "(n°|#|paquet_?|\b)($i\b|$n\b)" "$M" 2>/dev/null && grep -qiE "(n°|paquet) *($i|$n)\b.*(fait|vert|rouge|done|joué)" "$M"; then echo "n°$i $n : déjà fait par M3 → arrêt (croisement)"; break; fi
  cd "$F/wt"; env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY npx vitest run $(cat $F/paquet_$n) > $F/res_paquet_$n.log 2>&1; e=$?
  grep -E '^ FAIL ' $F/res_paquet_$n.log | sed -E 's/^ FAIL +(\|[^|]*\| )?//; s/ .*//' | sort -u > $F/rouges_paquet_$n.txt
  echo "n°$i paquet_$n exit=$e $(grep -E 'Test Files' $F/res_paquet_$n.log | tail -1) rouges=$(wc -l < $F/rouges_paquet_$n.txt)"
done; echo FIN
