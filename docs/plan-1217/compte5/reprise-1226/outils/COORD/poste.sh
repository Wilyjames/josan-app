#!/bin/bash
# poste.sh <dossier> : refait le poste de COORD sur une machine neuve.
# <dossier> = le scratchpad de la nouvelle fenêtre (chemin absolu, déjà là). Lancer depuis n'importe où.
# Les outils ont l'ancien chemin écrit dedans : il est remplacé par <dossier> dans les copies.
set -e
S=$1; [ -d "$S" ] || { echo "dossier absent : $S"; exit 1; }
APP=${APP:-/home/user/josan-app}; ALT=/tmp/claude-0/s/982755148180/scratchpad
PROD=${PROD:-c2/zug66-1226}; ZUG=${ZUG:-c4/zug67-halb-1148}
cd $APP
git fetch -q origin "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217" "+refs/heads/$PROD:refs/remotes/origin/$PROD" "+refs/heads/$ZUG:refs/remotes/origin/$ZUG"
# arbre <nom> <branche> [dossiers…] : avec dossiers = arbre partiel. Le bus est toujours partiel (docs/plan-1217, 1,4 Go).
arbre() { local n=$1 b=$2; shift 2; [ -e $S/$n/.git ] && return 0; git worktree add -q --no-checkout --detach $S/$n origin/$b
  [ $# -gt 0 ] && git -C $S/$n sparse-checkout set "$@"; git -C $S/$n checkout -q --detach origin/$b; }
arbre bus reprise/plan-1217 docs/plan-1217
# PROBE=1 : arbres d'app partiels, pour vérifier le poste ; sans PROBE : complets, environ 5 Go chacun (compter 30 Go en tout)
T=${PROBE:+scripts src supabase public}
arbre wt-h94 $PROD $T; arbre wt-hotma $PROD $T; arbre wt-zug2 $ZUG $T
Q=$S/bus/docs/plan-1217/compte5/reprise-1226/outils/COORD
mkdir -p $S/prod/lots $S/nm26 $S/sbcli $S/migq $S/train/ml
cp -n $Q/*.sh $Q/*.cjs $Q/*.mjs $Q/*.py $Q/*.tsv $S/; cp -n $Q/ketten/* $S/; cp -n $Q/prod/* $S/prod/; cp -n $Q/lots/* $S/prod/lots/; cp -n $Q/train/*.py $Q/train/*.sh $S/train/
[ -f $S/train/ml/l5.tsv ] || gzip -dc $Q/train/l5.tsv.gz > $S/train/ml/l5.tsv
[ "$S" = "$ALT" ] || grep -rlF "$ALT" $S/*.sh $S/*.cjs $S/*.mjs $S/*.py $S/prod $S/train/*.py $S/train/*.sh | xargs -r sed -i "s#$ALT#$S#g"
[ -n "$SANS_NPM" ] || { cp $S/wt-h94/package.json $S/wt-h94/package-lock.json $S/nm26/
  (cd $S/nm26 && npm ci --ignore-scripts --no-audit --no-fund >/dev/null) & (cd $S/sbcli && npm init -y >/dev/null && npm i supabase@3.8.0 --no-audit --no-fund >/dev/null) & wait; }
for w in wt-h94 wt-hotma wt-zug2; do [ -e $S/$w/node_modules ] || ln -s $S/nm26/node_modules $S/$w/node_modules; done
# .env : écrit par l'outil du dépôt à partir de l'environnement (valeurs publiques VITE_… seulement, jamais affichées)
for w in wt-h94 wt-hotma; do [ -f $S/$w/.env ] || (cd $S/$w && node scripts/pose/cloud-secrets.mjs >/dev/null) || echo ".env à faire dans $w (node scripts/pose/cloud-secrets.mjs)"; done
for v in SUPABASE_ACCESS_TOKEN CLOUDFLARE_API_TOKEN VITE_SUPABASE_URL_PRODUKTION VITE_SUPABASE_KEY_PRODUKTION VITE_SUPABASE_URL_STAGING VITE_SUPABASE_KEY_STAGING VITE_VAPID_PUBLIC_KEY; do [ -n "${!v}" ] && echo "$v là" || echo "$v MANQUE"; done
echo "Poste prêt dans $S"
