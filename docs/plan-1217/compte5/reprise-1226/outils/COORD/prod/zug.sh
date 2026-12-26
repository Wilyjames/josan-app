#!/bin/bash
# zug.sh <base> <nom du train> <lots...> : réunit plusieurs lots de reihe.txt dans wt-lot, un commit par lot ; un conflit = lot laissé dehors et nommé.
S=/tmp/claude-0/s/982755148180/scratchpad; L=$S/prod/lots; cd $S/wt-lot || exit 1
[ -z "$(git status --porcelain --untracked-files=no | head -1)" ] || { echo "HALT wt-lot pas propre"; exit 1; }
B=$1; Z=$2; shift 2; git checkout -q -B c4/$Z $B || exit 1; : > $L/$Z-lots.txt
for n in "$@"; do
  r=$(grep -E "^#?[0-9a-f]{40}\|$n-1224\|" $L/reihe.txt | head -1); r=${r#\#}; IFS='|' read -r sha nn t <<< "$r"
  [ -n "$sha" ] || { echo "$n : pas dans la file"; continue; }
  git merge-base --is-ancestor $sha HEAD && { echo "$n : déjà dedans"; echo "$nn|$t" >> $L/$Z-lots.txt; continue; }
  if ! bash $S/prod/merge1.sh $sha > $L/$Z-$n.txt 2>&1; then echo "$n DEHORS : $(tail -1 $L/$Z-$n.txt | cut -c1-250)"; git merge --abort; git checkout -q -f HEAD; continue; fi
  git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "$nn : $t ($sha)" -m "Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" && echo "$nn|$t" >> $L/$Z-lots.txt; echo "$n ok"
done
echo "TRAIN $Z $(git rev-parse HEAD) : $(wc -l < $L/$Z-lots.txt) lots, $(git diff --shortstat $B HEAD)"
echo "migrations : $(git diff --name-only --diff-filter=A $B HEAD -- supabase/migrations | xargs -n1 basename 2>/dev/null | tr '\n' ' ')"
