# paie-diff.sh A B : fichiers de garde (tests, scripts de garde) contenant lohn|paie, lignes retirées entre A et B
A=$1; B=$2
for f in $(git diff --name-only --diff-filter=MD $A $B | grep -E "(\.test\.|__tests__/|garde|guard)"); do
  git show $A:$f 2>/dev/null | grep -qiE "lohn|paie" || continue
  r=$(git diff --numstat $A $B -- "$f" | awk '{print $2}'); [ "$r" != "0" ] && echo "RETRAIT $r $f"
done; echo "fin paie-diff $A..$B"
