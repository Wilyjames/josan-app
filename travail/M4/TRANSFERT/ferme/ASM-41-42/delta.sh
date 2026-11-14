#!/bin/bash
# applique la suite $4..$5 d'une branche, ETAT-CIBLE recomposé au niveau JSON ; $1=items $2=fenêtre $3=branche ; $6..=chemins « version de la branche »
cd ${WT:-~/v41}; G="git -c user.name=ASM-41-42 -c user.email=ASM-41-42@bus"; it=$1; fen=$2; br=$3; a=$4; b=$5; shift 5
if git diff --binary $a $b -- . ':!docs/schalter/ETAT-CIBLE.json' | git apply --3way --index 2>/tmp/claude-0/ap-$fen.log; then :; else
  U=$(git diff --name-only --diff-filter=U); rest=""
  for f in $U; do if printf '%s\n' "$@" | grep -qx "$f"; then git show $b:$f > $f; git add $f; else rest="$rest $f"; fi; done
  [ -n "$rest" ] && { echo "CONFLIT $fen :$rest"; exit 1; }
fi
if ! git diff --quiet $a $b -- docs/schalter/ETAT-CIBLE.json; then python3 ~/ferme/etat_merge.py $a $b || exit 1; git add docs/schalter/ETAT-CIBLE.json; fi
$G commit -q -m "t${TR:-41} $it · $fen · $br@${NOM_B:-$b} (suite : ${NOM_A:-$a}..${NOM_B:-$b})" && echo "OK $fen"
