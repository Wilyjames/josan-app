#!/bin/bash
# vereinen.sh "<titre>" : les deux fusions sont prêtes (pas commises) dans zugm (app) et busp (page) ; refait ce qui est fabriqué, commet, pousse
set -e; S=/tmp/claude-0/s/508676063371/scratchpad; D=docs/plan-1217/planspiel-direkt-1223; T="$1"
M="Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLGJmA6hR84YWmxypjb"
cd /home/user/zugm; for f in zwilling-nacht-buendel-1224 zwilling-ersatz-buendel-1224 ks-waechter-buendel-1224 lohn-server-buendel-1224 zwilling-fichen-index planspiel-inventar-1222/inventar smart-assistent-1223/komplemente; do node scripts/$f.mjs >/dev/null 2>&1 || echo "échec $f"; done
node scripts/planspiel-fassung/kern-bauen.mjs $S/log/kern-m.js >/dev/null; cd /home/user/busp; cp $S/log/kern-m.js $D/seite/kern/kern.js; git add $D/seite/kern/kern.js; [ -z "$(git diff --name-only --diff-filter=U)" ]
git -c gc.auto=0 commit -q -m "$T

$M"; PH=$(git rev-parse HEAD); git -c gc.auto=0 push -q origin HEAD:c4/seite-kontrolle-pm-1224; echo "page $PH"
rm -rf -- $S/leit3; mkdir $S/leit3; git archive $PH $D docs/plan-1217/maquette-1222/echt | tar x -C $S/leit3
bash $S/outils/recette-bau-r.sh $S/leit3 /home/user/zugm 2>&1 | grep -E "^kern i|^kern d"; cd /home/user/zugm; [ -z "$(git diff --name-only --diff-filter=U)" ]; git add -u
! git grep -nE '\(\?<[!=]' -- src public/planspiel-fassung ':!**/__tests__/**' ':!*gate-sweep*' || { echo LOOKBEHIND; exit 1; }
git -c gc.auto=0 commit -q -m "$T (page ${PH:0:11})

$M"; git -c gc.auto=0 push -q origin HEAD:c4/stadt-naechster-1226; echo "app $(git rev-parse HEAD)"
