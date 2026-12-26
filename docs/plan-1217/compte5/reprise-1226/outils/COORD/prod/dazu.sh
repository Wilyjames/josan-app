#!/bin/bash
# dazu.sh <nom du train> "sha|phrase"... : ajoute des lots verts au train ouvert (dernier de la file), pousse, met la ligne à jour
S=/tmp/claude-0/s/982755148180/scratchpad; L=$S/prod/lots; Z=$1; shift; cd $S/wt-zug || exit 1
z=$(grep -E "^[0-9a-f]{40}\|$Z-1224\|" $L/reihe.txt | head -1); alt=${z%%|*}; [ "$(git rev-parse HEAD)" = "$alt" ] || git checkout -q --detach $alt; t=${z##*|}
[ -n "$z" ] && ! grep -qF "|$Z-1224|" $L/fertig.txt || { echo "train $Z déjà parti ou absent"; exit 1; }
git fetch -q --filter=blob:none origin 2>/dev/null
for x in "$@"; do s=${x%%|*}; if bash $S/prod/merge2.sh $s > /tmp/m.txt 2>&1; then git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -m "$Z : ${x#*|} ($s)

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w"; t="$t, ${s:0:11} ${x#*|}"; echo "ok $s"; else echo "DEHORS $s $(tail -1 /tmp/m.txt)"; git merge --abort; fi; done
N=$(git rev-parse HEAD); git push -q origin HEAD:refs/heads/c4/$Z-stand-$(date +%H%M) 2>&1 | grep -iE "reject|error"
python3 - "$z" "$N|$Z-1224|$t" <<'P'
import sys; p='/tmp/claude-0/s/982755148180/scratchpad/prod/lots/reihe.txt'; s=open(p,encoding='utf8').read(); assert s.count(sys.argv[1])==1; open(p,'w',encoding='utf8').write(s.replace(sys.argv[1],sys.argv[2]))
P
echo "$Z = $N"
