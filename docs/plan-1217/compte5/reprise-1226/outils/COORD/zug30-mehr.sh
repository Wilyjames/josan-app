cd $S/wt-zug2
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in 7e101b17b09e e641669864a7 69d2473d664 1d46a88b613e 21c111cebc16 e83cc66545aa baf62e71dde2 012f4bd4db94 bd70a9b88252; do
 grep -qx "$x" $S/zug30-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug30-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 30 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug30-drin.txt
done
