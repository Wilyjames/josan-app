#!/bin/bash
# zugm.sh <arbre> <Name> <drin> sha… : réunit ; listes calculées → la nôtre (refaites après) ; js en conflit → mot par mot (wm.py) ; ce qui reste s'arrête et s'affiche
S=/tmp/claude-0/s/982755148180/scratchpad; cd $1 || exit 1; Z=$2; D=$3; shift 3; G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
GEN='fichenIndex\.json|schalterManifest\.json|_komplemente\.gen\.js|LIENS-PLAN\.json|ANKER-APP-A-POSER\.md|ablaeufe-1216/dissection|ablaeufeKatalog1217\.gen\.json|ablaeufeV2_1216\.gen\.json|REFERENZEN-20\.md|leseRufe\.gen\.js|css-kritisch|rechner\.gen\.js'
fertig() { "${G[@]}" commit -q -m "$Z : + $1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$1 ok $2"; echo $1 >> $D; }
for x in "$@"; do
 git cat-file -e "$x^{commit}" 2>/dev/null || git fetch -q origin; git cat-file -e "$x^{commit}" 2>/dev/null || { echo "UNBEKANNT $x"; exit 1; }
 grep -qx "$x" $D 2>/dev/null && continue; git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $D; continue; }
 if bash $S/prod/merge2.sh $x > $S/m-$$.txt 2>&1; then fertig $x; continue; fi
 U=$(git diff --name-only --diff-filter=U); [ -z "$U" ] && { echo "STOP $x"; tail -4 $S/m-$$.txt; exit 1; }
 g=$(echo "$U" | grep -E "$GEN"); [ -n "$g" ] && { git checkout -q --ours -- $g; git add $g; }
 r=$(echo "$U" | grep -vE "$GEN"); [ -z "$r" ] && { fertig $x "(listes)"; continue; }
 J=$(echo "$r" | grep -E '\.(jsx?|mjs|css|sql|ts)$'); python3 $S/wm.py $J > $S/wm-$$.txt; O=$(grep '^ok ' $S/wm-$$.txt | cut -c4-); [ -n "$O" ] && { for f in $O; do case $f in *.js|*.mjs) node --check $f || { echo "SYNTAX $f"; exit 1; };; esac; done; git add $O; }
 [ -z "$(git diff --name-only --diff-filter=U)" ] && { fertig $x "(mot par mot : $(echo $O | tr '\n' ' '))"; continue; }
 echo "CONFLIT $x : $(git diff --name-only --diff-filter=U | tr '\n' ' ')"; grep -v '^ok ' $S/wm-$$.txt | cut -c1-900; exit 1
done
