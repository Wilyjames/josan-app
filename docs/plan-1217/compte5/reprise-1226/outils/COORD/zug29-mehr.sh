cd $S/wt-zug
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in c2da48da9db0 ff211f609206 803f6da30302 abe0723764d1 0edf03aef715 a02c45d045dc e7103881c563 c1787f680670 fcc2b395fd8a 96998f402e5f 993e2cc47f c884e433ef6b 355ec52ffa6d 66878659662d; do
 grep -qx "$x" $S/zug29-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug29-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 29 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug29-drin.txt
done
