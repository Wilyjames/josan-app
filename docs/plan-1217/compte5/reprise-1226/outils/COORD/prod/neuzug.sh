#!/bin/bash
# neuzug.sh <base> <nom> "sha|phrase"... : bâtit un train neuf dans wt-zug, le pousse, écrit sa ligne dans $L/<nom>-zeile.txt (à mettre dans la file après les essais)
S=/tmp/claude-0/s/982755148180/scratchpad; L=$S/prod/lots; B=$1; Z=$2; shift 2; cd ${WT:-$S/wt-zug} || exit 1
[ -z "$(git status --porcelain --untracked-files=no | head -1)" ] || { echo "arbre pas propre"; exit 1; }
git fetch -q --filter=blob:none origin 2>/dev/null; git checkout -q --detach $B || exit 1; t=""
for x in "$@"; do s=${x%%|*}
 git merge-base --is-ancestor $s HEAD && { echo "déjà dedans $s"; continue; }
 if bash $S/prod/merge2.sh $s > $L/$Z-${s:0:8}.txt 2>&1; then git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "$Z : ${x#*|} ($s)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w"; t="$t, ${s:0:11} ${x#*|}"; echo "ok $s"; else echo "DEHORS $s $(tail -1 $L/$Z-${s:0:8}.txt | cut -c1-300)"; git merge --abort; git checkout -q -f HEAD; fi; done
N=$(git rev-parse HEAD); git push -q origin HEAD:refs/heads/c4/$Z-stand-$(date +%H%M) 2>&1 | grep -iE "reject|error"
echo "$N|$Z-1224|Zug ${Z#zug}: ${t#, }" > $L/$Z-zeile.txt; echo "$Z = $N $(git diff --shortstat $B HEAD)"; echo "migrations : $(git diff --name-only --diff-filter=A $B HEAD -- supabase/migrations | xargs -n1 basename 2>/dev/null | tr '\n' ' ')"
