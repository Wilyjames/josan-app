# schreibt jedes neue « IN PRODUKTION » aus band.txt in « Posés » von FILE-LOTS und schiebt den Bus
S=/tmp/claude-0/s/982755148180/scratchpad; F=docs/plan-1217/planspiel-direkt-1223/prets/FILE-LOTS-1224.md; cd $S/bus; n=0
while read -r h _ _ lot sha; do grep -q "| $sha | $lot" $F && continue
 z=$(grep "|$lot|" $S/prod/lots/reihe.txt | head -1); echo "| ${h:0:5} | $sha | $lot = $(echo "$z"|cut -d'|' -f3) @ $(echo "$z"|cut -c1-11) |" >> $F; n=$((n+1)); done < <(grep "IN PRODUKTION" $S/prod/lots/band.txt)
[ $n = 0 ] && { echo "rien de neuf"; exit 0; }
git add $F; git -c user.name=COORD -c user.email=coord@bus commit -q -m "Posés : $n lot(s) en production

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w"; bash $S/prod/bus-schieben.sh
