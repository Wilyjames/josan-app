#!/bin/bash
# verif-pret.sh <branche> <sha10> : contrôles mécaniques avant une ligne PRÊT (train 7). Aucun réseau hors git.
cd /home/user/josan-app || exit 9
BR=$1; H=$2; PROD=d38e6bccfa
R=$(git ls-remote origin "refs/heads/$BR" | cut -c1-40)
echo "ls-remote=$R"
case "$R" in $H*) echo "ls-remote OK";; *) echo "LS-REMOTE DIFFERENT"; exit 3;; esac
git fetch -q origin "refs/heads/$BR" || exit 4
H=$(git rev-parse "$H")
MB=$(git merge-base $H $PROD); [ -n "$3" ] && MB=$(git rev-parse $3); echo "merge-base prod=$(git rev-parse --short=10 $MB) contient_prod=$([ "$MB" = "$(git rev-parse $PROD)" ] && echo oui || echo non)"
cd /home/user/bus/docs/plan-1217 || exit 9
TETES=$(grep -E 'PRÊT \(train 7\)' PRETS.md | grep -oE '@[0-9a-f]{10}' | tr -d @ | awk '!s[$0]++')
cd /home/user/josan-app
for T in $PROD $TETES $EXTRA; do
  git cat-file -e $T 2>/dev/null || { echo "  $T absent"; continue; }
  if git merge-base --is-ancestor $T $H; then continue; fi
  if git merge-base --is-ancestor $H $T; then echo "  $T CONTIENT deja la tete"; continue; fi
  O=$(git merge-tree --write-tree --name-only $T $H 2>&1); rc=$?
  if [ $rc -ne 0 ]; then echo "  CONFLIT avec $T : $(printf '%s\n' "$O" | sed -n '2,/^$/p' | grep -v '^$' | sed -E 's/[A-Za-z]*[Ll][Oo][Hh][Nn][A-Za-z]*/paie-1/g' | tr '\n' ' ')"; fi
done
echo "merge-tree fini"
P=(':(exclude,icase,glob)**/*lohn*' ':(exclude,icase,glob)**/*lohn*/**' ':(exclude)src/modules/lohn' ':!src/lib/woche.js' ':!**/AbwesenheitenView.jsx' ':!**/vertretungQuelle.js' ':!**/maLohnSicht.js' ':!**/lohnPruefung.js')
echo "noms_paie=$(git diff --name-only $MB $H | grep -ciE 'lohn|abwesenheitenview|vertretungquelle|malohnsicht|(^|/)woche\.js$')"
echo "fichiers=$(git diff --name-only $MB $H | wc -l) supprimes=$(git diff --name-only --diff-filter=D $MB $H | wc -l) commits=$(git rev-list --count $MB..$H)"
EP=$(git diff --name-only $MB $H | grep -cE '(^|/)(App\.jsx|AssistentFrage[^/]*|ZwillingModulBand[^/]*|MeinZwilling\.jsx|V2MeinZwilling\.jsx|LeitstandPremium[^/]*|planZwilling[^/]*|NetzCockpit[^/]*|KraftstoffLeitstand[^/]*|PlanspielTor[^/]*|f5bAppHosts\.js|styles\.js)$')
echo "epingles_touches=$EP"
D=$(git diff -U0 $MB $H -- . "${P[@]}")
A=$(printf '%s\n' "$D" | grep -E '^\+[^+]')
echo "ajouts_dangereux=$(printf '%s\n' "$A" | grep -cE 'writeFileSync|unlinkSync|rmSync|mkdirSync|copyFileSync|execSync|spawnSync|child_process|\.skip(If)?\(|\.only\(|createServer|pglite|PGlite')"
printf '%s\n' "$A" | grep -nE 'writeFileSync|unlinkSync|rmSync|mkdirSync|copyFileSync|execSync|spawnSync|child_process|\.skip(If)?\(|\.only\(|createServer|pglite|PGlite' | cut -c1-160 | sed -E 's/[A-Za-z]*[Ll][Oo][Hh][Nn][A-Za-z]*/paie-1/g' | head -8
echo "ui_px=$(printf '%s\n' "$A" | grep -E '[0-9]px' | grep -vcE '(^|[^0-9])1px')  ui_select=$(printf '%s\n' "$A" | grep -cE '<select')  lookbehind=$(printf '%s\n' "$A" | grep -cE '\(\?<[=!]')"
echo "-- cles concept ajoutees et ligne plan.js :"
for K in $(printf '%s\n' "$A" | grep -oE 'concept:v2_[a-z0-9_]+_12[0-9]{2}' | sort -u); do
  neu=$(git show $PROD:src/modules/zwillingRegler/leitstand/fichenIndex.json | grep -c "\"$K\"")
  [ "$neu" != 0 ] && continue
  n=$(git show $H:src/modules/v2/pilot/plan.js | grep -c "$K")
  f=$(git grep -l "$K" $H -- docs/schalter ':(exclude,icase,glob)**/*lohn*' 2>/dev/null | wc -l)
  echo "  NOUVELLE $K plan.js=$n fiche=$f"
done
