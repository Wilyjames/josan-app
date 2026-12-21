#!/bin/bash
# pousse HEAD du bus sur reprise/plan-1217 puis vérifie (procédure C3)
cd /home/user/bus || exit 9
ok=0
for i in 1 2 3 4; do
  if git fetch -q origin reprise/plan-1217 && git merge --no-edit -q FETCH_HEAD && git push -q origin HEAD:reprise/plan-1217; then ok=1; break; fi
  sleep $((i*3))
done
echo "push_ok=$ok"
L=$(git rev-parse HEAD); R=$(git ls-remote origin refs/heads/reprise/plan-1217 | cut -c1-40)
echo "local=${L:0:10} distant=${R:0:10} egal=$([ "$L" = "$R" ] && echo oui || echo NON)"
echo "conflits_non_resolus=$(git diff --name-only --diff-filter=U | wc -l)"
X="':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js'"
echo "marqueurs_plan1217=$(eval "git grep -c '^<<<<<<< ' -- docs $X" | grep -c '^docs/plan-1217/')"
for f in docs/plan-1217/compte3/MESSAGES-C3.md docs/plan-1217/PRETS.md; do
  echo "lignes_fichier_ligne $f=$(grep -cE '^[A-Za-z0-9_./ -]+\.[A-Za-z0-9]+:[0-9]+$' $f)"
done
