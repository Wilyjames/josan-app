#!/bin/bash
L=/tmp/claude-0/-home-user-josan-app/d23b0bf9-5c3d-5ea8-9f59-e9dcfe571188/scratchpad/suite-t4
cd /home/user/wt-t4
V=scripts/v10/lauf4
echo "tete $(git rev-parse --short HEAD) serrure=$(grep -c setup-netzsperre vite.config.js) debut $(date -u +%H:%M:%S)"
for i in 1 2 3 4 5; do
  node $V/kontrollen.mjs > $L/kontrollen-$i.txt 2>&1; rc=$?
  ch=$(git status --short -- '*.kontrolle.json' | wc -l); h=$(git status --short -- '*.kontrolle.json' | md5sum | cut -c1-8)
  echo "kontrollen passe $i rc=$rc fichiers=$ch empreinte=$h"
  [ "$h" = "$prev" ] && break; prev=$h
done
for c in "liens.mjs" "liens.mjs --plan" "liens.mjs --tabellen" "liens.mjs --ancres" "profil-tage.mjs" "joubar.mjs" "ecran/leseplan.mjs" "leser-anker.mjs --tabelle" "leser-anker.mjs --lots v3 --tabelle" "leser-anker.mjs --lots kontrolle --tabelle" "leser-anker-poser.mjs"; do
  node $V/$c > $L/chaine.txt 2>&1; echo "chaine $c rc=$?"
done
node $V/liens.mjs --plan --controle > $L/porte1.txt 2>&1; echo "PORTE liens --plan --controle rc=$?"
node $V/refus-motif-leer.mjs > $L/porte2.txt 2>&1; echo "PORTE refus-motif-leer rc=$?"
npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser,ecran-p5}.test.js src/__tests__/gate-sweep.test.js > $L/banc.txt 2>&1; echo "BANC rc=$? $(grep -E 'Test Files|^ +Tests ' $L/banc.txt | tr -s ' ' | tr '\n' ' ')"
git status --short > $L/chaine-fichiers.txt; echo "chaine a touche $(wc -l < $L/chaine-fichiers.txt) fichiers"
npx vitest run src/__tests__/netzsperre.test.js > $L/netzsperre.txt 2>&1; echo "netzsperre rc=$? $(grep -E '^ +Tests ' $L/netzsperre.txt)"
npm run build > $L/build.txt 2>&1; echo "build rc=$? $(date -u +%H:%M:%S) $(ls dist/assets/index-*.js 2>/dev/null | xargs -n1 basename | tr '\n' ' ')"
for n in 1 2 3 4; do
  npx vitest run --shard=$n/4 --maxWorkers=1 > $L/shard$n.txt 2>&1; rc=$?
  echo "shard $n/4 rc=$rc $(date -u +%H:%M:%S) | $(grep -E 'Test Files' $L/shard$n.txt | tr -s ' ') | $(grep -E '^ +Tests ' $L/shard$n.txt | tr -s ' ')"
done
echo "fin $(date -u +%H:%M:%S)"
