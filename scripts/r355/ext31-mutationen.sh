#!/usr/bin/env bash
# EXT-31 · 3.5.5 · Audit 26.10 (P02 P03 P04 P06 P07) : chaque fix W2 est
# éteint par UNE mutation ciblée, la bank doit passer au ROUGE ; puis le
# fichier est restauré (git checkout). Sortie : une ligne par constat.
# Usage : bash scripts/r355/ext31-mutationen.sh   (rien n'est commité)
set -u
cd "$(git rev-parse --show-toplevel)"
LOG="${TMPDIR:-/tmp}/ext31-mut"; mkdir -p "$LOG"; rot=0
mut(){ id=$1; f=$2; from=$3; to=$4; shift 4
  FROM="$from" TO="$to" perl -0pi -e 's/\Q$ENV{FROM}\E/$ENV{TO}/g' "$f"
  if git diff --quiet -- "$f"; then echo "$id MUTATION NICHT ANGEWENDET"; return; fi
  node node_modules/vitest/vitest.mjs run "$@" > "$LOG/$id.log" 2>&1; e=$?; git checkout -- "$f"
  [ $e -ne 0 ] && rot=$((rot+1)); echo "$id ohne Fix EXIT=$e"; }
mut P02 src/modules/datencenter/registerSaat.js '{ nur: nurQuellen }' 'undefined' src/modules/datencenter/__tests__/w2-p02-p13-nur-die-noetigen-quellen.test.js
mut P03 src/lib/refreshLauf.js 'if (!laeuft) return los(arg);' 'return los(arg);' src/__tests__/w2-datenschicht.test.js
mut P04 src/data/realtimeTabellen.js 'timer = setT(feuern, Math.max' 'feuern(); timer = setT(feuern, Math.max' src/__tests__/w2-datenschicht.test.js
mut P06 src/lib/storage.js 'if(erwartung&&typeof erwartung==="object")' 'if(false&&erwartung&&typeof erwartung==="object")' src/lib/__tests__/w2-dokumente-p05-p09.test.js
mut P07 src/lib/dokument/ablage.js 'const dateiId = absicht ? (absicht.dateiId = absicht.dateiId || "dokr-" + uid()) : "dokr-" + uid();' 'const dateiId = "dokr-" + uid();' src/lib/__tests__/w2-dokumente-p05-p09.test.js
echo "ROT=$rot/5"; [ "$rot" -eq 5 ]
