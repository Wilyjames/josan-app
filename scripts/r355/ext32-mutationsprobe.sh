#!/usr/bin/env bash
# EXT-32 (28.10.2026) — Audit 26.10, P08 P09 P10 P11 P14 P15 : la preuve
# « rouge sans le fix, vert avec ». Pour chaque constat, le fix W2 est retiré
# en mémoire de travail (une seule ligne remplacée), la bank doit tomber
# (EXIT≠0) ; puis le fichier est restauré (git checkout --) et la même bank
# doit passer (EXIT=0). Aucun fichier ne reste modifié.
# Usage : bash scripts/r355/ext32-mutationsprobe.sh   → EXIT=0 si les six tiennent.
set -u
cd "$(dirname "$0")/../.."
LOG="${TMPDIR:-/tmp}/ext32-probe"; mkdir -p "$LOG"; fehler=0
probe(){ local id=$1 f=$2 von=$3 nach=$4 t=$5
  git diff --quiet -- "$f" || { echo "$id : $f déjà modifié, refus"; fehler=1; return; }
  node scripts/r355/ext32-muster-ersetzen.mjs "$f" "$von" "$nach" || { echo "$id : MUSTER FEHLT"; fehler=1; return; }
  npx vitest run "$t" -t "$id" > "$LOG/$id-ohne.log" 2>&1; local rot=$?
  git checkout -- "$f"
  npx vitest run "$t" -t "$id" > "$LOG/$id-mit.log" 2>&1; local gruen=$?
  echo "$id  ohne Fix EXIT=$rot  ·  mit Fix EXIT=$gruen"
  [ "$rot" -ne 0 ] && [ "$gruen" -eq 0 ] || fehler=1; }
D=src/lib/__tests__/w2-dokumente-p05-p09.test.js
C=src/modules/chat/__tests__/w2-p10-p11-posteingang-und-badge-lesen-weniger.test.js
probe P08 src/lib/files.js 'try{gelesen=await sGetViele(teil.map((id)=>"file:"+id),null);}' 'try{gelesen=null;}' $D
probe P09 src/lib/files.js 'const kopf=await sKopf("file:"+id),' 'const kopf=null,' $D
probe P10 src/modules/chat/repository.js 'try { gelesen = await sGetViele(zuLesen.map(CHAT_KONV_KEY), null); } catch' 'try { throw 0; } catch' $C
probe P11 src/modules/chat/hooks.js 'const kv = chatBackend() === "kv";' 'const kv = false;' $C
probe P14 src/modules/notifications/glockeZeilen.js 'const faellig = !k ||' 'const faellig = true ||' src/__tests__/w2-datenschicht.test.js
probe P15 src/lib/verlauf.js 'const zurTabelle = (ev) => tabelleAnhaengen(ev);' 'const zurTabelle = async () => {};' src/lib/__tests__/p15-verlauf-tabelle.test.js
exit $fehler
