#!/usr/bin/env bash
# EXT-32 (28.10.2026) — Audit 26.10, P08 P09 P10 P11 P14 P15 : la preuve
# « rouge sans le fix, vert avec ». Pour chaque fix, une ligne est remplacée en
# mémoire de travail (le fix retiré), la bank doit tomber (EXIT≠0) ; puis le
# fichier est restauré (git checkout --) et la même bank doit passer (EXIT=0).
# Les migrations se retirent par leur variable *_OHNE=1. Aucun fichier ne reste modifié.
#   W2-…   : les fixes de Welle 2 (26.10), déjà sur la base 8b5fefa15 ;
#   EXT32-…: les fixes de ce lot.
# Usage : bash scripts/r355/ext32-mutationsprobe.sh   → EXIT=0 si tout tient.
set -u
cd "$(dirname "$0")/../.."
LOG="${TMPDIR:-/tmp}/ext32-probe"; mkdir -p "$LOG"; fehler=0
probe(){ local id=$1 f=$2 von=$3 nach=$4 t=$5 muster=$6
  git diff --quiet -- "$f" || { echo "$id : $f a des changements non commités, refus"; fehler=1; return; }
  node scripts/r355/ext32-muster-ersetzen.mjs "$f" "$von" "$nach" || { echo "$id : MUSTER FEHLT"; fehler=1; return; }
  node node_modules/vitest/vitest.mjs run "$t" -t "$muster" > "$LOG/$id-ohne.log" 2>&1; local rot=$?
  git checkout -- "$f"
  node node_modules/vitest/vitest.mjs run "$t" -t "$muster" > "$LOG/$id-mit.log" 2>&1; local gruen=$?
  echo "$id  ohne Fix EXIT=$rot  ·  mit Fix EXIT=$gruen"
  [ "$rot" -ne 0 ] && [ "$gruen" -eq 0 ] || fehler=1; }
ohneMigration(){ local id=$1 var=$2 t=$3
  env "$var=1" node node_modules/vitest/vitest.mjs run "$t" > "$LOG/$id-ohne.log" 2>&1; local rot=$?
  node node_modules/vitest/vitest.mjs run "$t" > "$LOG/$id-mit.log" 2>&1; local gruen=$?
  echo "$id  ohne Migration EXIT=$rot  ·  mit Migration EXIT=$gruen"
  [ "$rot" -ne 0 ] && [ "$gruen" -eq 0 ] || fehler=1; }
D=src/lib/__tests__/w2-dokumente-p05-p09.test.js
C=src/modules/chat/__tests__/w2-p10-p11-posteingang-und-badge-lesen-weniger.test.js
probe W2-P08 src/lib/files.js 'try{gelesen=await sGetViele(teil.map((id)=>"file:"+id),null);}' 'try{gelesen=null;}' $D P08
probe W2-P09 src/lib/files.js 'const kopf=await sKopf("file:"+id),' 'const kopf=null,' $D P09
probe W2-P10 src/modules/chat/repository.js 'try { gelesen = await sGetViele(zuLesen.map(CHAT_KONV_KEY), null); } catch' 'try { throw 0; } catch' $C P10
probe W2-P11 src/modules/chat/hooks.js 'const kv = chatBackend() === "kv",' 'const kv = false,' $C P11
probe W2-P14 src/modules/notifications/glockeZeilen.js 'const faellig = !k ||' 'const faellig = true ||' src/__tests__/w2-datenschicht.test.js P14
probe W2-P15 src/lib/verlauf.js 'const zurTabelle = (ev) => tabelleAnhaengen(ev);' 'const zurTabelle = async () => {};' src/lib/__tests__/p15-verlauf-tabelle.test.js P15
probe EXT32-P08 src/lib/files.js 'await sDateiMeta(offen.map((id)=>"file:"+id))' 'null' src/lib/__tests__/ext32-p08-namen-ohne-blob.test.js P08
ohneMigration EXT32-P08-DB EXT32_META_OHNE src/__tests__/ext32/datei-meta-pglite.test.js
probe EXT32-P15a src/lib/verlauf.js 'if (vorher == null || standVomServer) return;' 'if (vorher == null) return;' src/lib/__tests__/ext32-p15a-eventlog-stand-server.test.js P15
ohneMigration EXT32-P15a-DB EXT32_STAND_OHNE src/__tests__/ext32/eventlog-stand-pglite.test.js
probe EXT32-P14 src/modules/notifications/repository.js 'gesamt = Number.isFinite(erste.count) ? erste.count : null, ab = [];' 'gesamt = null, ab = [];' src/modules/notifications/__tests__/ext32-p14-liste-seitenzaehlung.test.js P14
probe EXT32-P10 src/modules/chat/repository.js 'if (chatBilanzServer()) { const fertig' 'if (false) { const fertig' src/modules/chat/__tests__/ext32-p10-p11-bilanz-am-server.test.js P10
probe EXT32-P11 src/modules/chat/hooks.js 'srv = kv && chatBilanzServer() ?' 'srv = false ?' src/modules/chat/__tests__/ext32-p10-p11-bilanz-am-server.test.js P11
ohneMigration EXT32-P10P11-DB EXT32_CHAT_OHNE src/__tests__/ext32/chat-faden-bilanz-pglite.test.js
exit $fehler
