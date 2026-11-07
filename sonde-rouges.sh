#!/bin/bash
# Rejoue les familles des 8 rouges annoncés et liste les fichiers rouges. Usage : rouges.sh <worktree> <sortie>
cd "$1" || exit 2
timeout 580 npx vitest run \
  src/__tests__/rechte/rollen-inventar-wache.test.js \
  src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js \
  src/lib/__tests__/n302-la-vue-empruntee-signait-une-lecture-que-personne-n-avait-faite.test.js \
  src/__tests__/k4 \
  src/__tests__/audit-e1-20261105 src/__tests__/audit-g3b src/lib/__tests__/aud-d08-401-entwurf-nicht-signierbar.test.js \
  src/modules/pwa/__tests__/e5-app-komplett.test.js src/modules/ln/__tests__/e5-heute-und-antraege-zaehlen-gleich.test.js \
  src/modules/notifications/__tests__/e5-glocke-start-hoechstens-zwei-lesungen.test.js src/modules/notifications/__tests__/e5-push-sammeln-und-sw.test.js \
  src/modules/notifications/__tests__/e5-ma-aenderung-und-tieflink.test.js \
  src/__tests__/audit-kosten/k16-aufrechnung-glocke-sagt-lohn.test.js src/__tests__/lauf4/k16-anker-fahrtstatus.test.js src/__tests__/lauf4/k16-partage-jouables.test.js \
  src/__tests__/lauf4/anc1-k16-identite.test.js src/__tests__/lauf4/anc2-k16-identite.test.js src/__tests__/lauf4/anc3-k16-identite.test.js \
  src/__tests__/lauf4/wache-sonden-t26-pglite.test.js > "$2" 2>&1
grep -E '^ FAIL ' "$2" | sed -E 's/ > .*//' | sort -u
grep -E '^ +(Tests|Test Files) ' "$2"
