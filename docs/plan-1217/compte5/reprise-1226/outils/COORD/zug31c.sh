cd $S/wt-zug2
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in 07207a3f6fd 3d7a915379f1 8cf3f9782db 8587b331aa19 296ab34741b4 96ecb7d355c b066c925f2b9 c4c26019f81 7029245b3e80; do
 grep -qx "$x" $S/zug31c-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug31c-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 31 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug31c-drin.txt
done
