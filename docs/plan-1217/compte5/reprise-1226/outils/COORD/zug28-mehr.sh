cd $S/wt-lot
G=(git -c user.name=COMPTE2 -c user.email=compte2@bus)
for x in 1cd738dd7c1 d2c7cae3e858 8314192ca972 a6861b532cf cc7bc7ed25ce fdc4789e05af 05c33f3baff2 b68b711d8185 547740a06619 2192b607118d 785b634f8d82 5e81aaca6819 2161bd16afe4 250ad6eff0e6 767d87c15315 0f55f475c5a c174196632c 9463cb95ff58; do
 grep -qx "$x" $S/zug28-drin.txt 2>/dev/null && continue
 git merge-base --is-ancestor $x HEAD && { echo "$x déjà"; echo $x >> $S/zug28-drin.txt; continue; }
 bash $S/prod/merge2.sh $x > $S/m28.txt 2>&1 || { echo "CONFLIT $x"; tail -4 $S/m28.txt; exit 1; }
 "${G[@]}" commit -q -m "Zug 28 : + $x

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w" 2>/dev/null; echo "$x ok"; echo $x >> $S/zug28-drin.txt
done
