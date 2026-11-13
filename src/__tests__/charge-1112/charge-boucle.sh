#!/bin/bash
# M2.fautes-serveur 12.11.2026 — preuve « 20 verts de suite sous la même charge » des deux bancs de temps.
# Exemple : N=20 src/__tests__/charge-1112/charge-boucle.sh "$PWD" src/__tests__/charge-1112/charge-liste.txt /tmp/boucle.txt
# Grep navigateur des fichiers et de leurs imports : 0 (vérifié avant chaque lancement).
# 20 passages des deux bancs SOUS CHARGE : un vitest de fond (16 bancs pglite, 4 cœurs saturés) tourne pendant chaque passage.
# Usage : charge-boucle.sh <arbre> <liste-charge> <sortie>
set -u
A="$1"; L="$2"; O="$3"
cd "$A" || exit 2
CIBLES="src/__tests__/m2-s-chantier/ln-kv-schreiben-perf-pglite.test.js src/__tests__/lot-f-lesen-1111/eigen-viele-eintraege-pglite.test.js"
E="env -u VITE_SUPABASE_URL_PRODUKTION -u VITE_SUPABASE_KEY_PRODUKTION -u VITE_SUPABASE_URL_STAGING -u VITE_SUPABASE_KEY_STAGING -u SUPABASE_ACCESS_TOKEN TZ=Europe/Berlin"
: > "$O"
for i in $(seq 1 ${N:-20}); do
  setsid bash -c "$E node node_modules/vitest/vitest.mjs run $(cat "$L" | tr '\n' ' ') > /dev/null 2>&1" &
  LAST=$!
  sleep 25
  la=$(cut -d' ' -f1 /proc/loadavg)
  r=$($E node node_modules/vitest/vitest.mjs run $CIBLES 2>&1 | grep -E 'Tests |×' | tr -s ' ' | tr '\n' ' ')
  echo "passage $i · load $la · $r" >> "$O"
  kill -- -$LAST 2>/dev/null; wait $LAST 2>/dev/null
done
echo FIN >> "$O"
