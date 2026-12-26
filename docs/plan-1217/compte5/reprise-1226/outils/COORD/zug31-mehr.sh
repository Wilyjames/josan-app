cd $S/wt-zug
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in 2e996651afad 59c6f6d8370d 5f8fafe6915f 5abad63b3763 92b02ceae342 ca5fa0dc2576 5c6649438f0 9cfddd7193ad 8a760bd463e1 fddf9e72f205 b37471608ed4 b5d10c2af236 0cf24eb8be17 a5e2dcb8d58a 4f85e6e706f9 ab885e8dbd57 36af3519d143 28eaf312e3a1 6920195c2ddf 8ab750f5113e 2adfa79caa6e 344d0273cd66 0a905987ee5b a30d016a2b12 383c9df8368a 555f714b07b df3e022cc69 809a60a3a73 266dd33f9f12 d9686bfd48c d21b680712ed 033529f5762 2c7d2feca5d3; do
 grep -qx "$x" $S/zug31-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug31-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 31 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug31-drin.txt
done
