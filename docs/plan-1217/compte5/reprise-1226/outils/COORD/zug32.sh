cd $S/wt-lot
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in 2d051620cbd c1b1258b4dc b34793a2a9dd 4568993857d 2f4a1f219739 500725f1202 063120ca25d4 c8516c6904d8 d91e0d1d5022; do
 grep -qx "$x" $S/zug32-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug32-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 32 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug32-drin.txt
done
