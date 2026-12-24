# zug.sh <n> <sha> « titre » : réunit <sha> sur HEAD du train
T=/tmp/claude-0/s/294635221939/scratchpad; cd $T/zug; A=$(git rev-parse HEAD)
[ -z "$WEITER" ] && git merge --no-commit --no-ff $2 >/dev/null 2>&1; 
U=$(git diff --name-only --diff-filter=U); echo "== $1 $2 · conflits : ${U:-aucun}"
R=$(echo "$U" | grep -v "css-kritisch\|^$"); [ -n "$WEITER" ] && { [ -n "$R" ] && git add $R; R=; }; [ -n "$R" ] && { echo "À RÉGLER : $R"; exit 2; }
if echo "$U" | grep -q css-kritisch; then git checkout -q --theirs scripts/lib/css-kritisch-1221.gen.json; fi
node scripts/c2-vitesse/css-kritisch.mjs --pruefen >/dev/null 2>&1 || node scripts/c2-vitesse/css-kritisch.mjs --erneuern | tail -1
git grep -n "^<<<<<<< " -- src scripts supabase docs/schalter | head -3
git add scripts/lib/css-kritisch-1221.gen.json; (printf 'Zug %s : %s (%s) réuni sur la tête qui précède\n\n' "$1" "$3" "$2"; cat $T/att.txt) > $T/mz.txt; git commit -qF $T/mz.txt
git push -q origin HEAD:refs/heads/c4/zug-$1-1224 2>/dev/null; echo "tête $(git rev-parse HEAD)"; git diff --name-only $A HEAD -- supabase/migrations docs/schalter; python3 $T/auf.py $A HEAD ${SEIT:-5377c162bdf~12}
