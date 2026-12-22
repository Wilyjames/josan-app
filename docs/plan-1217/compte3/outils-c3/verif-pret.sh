#!/bin/bash
# verif-pret.sh <branche> <sha10> : contrôles mécaniques avant une ligne PRÊT (train 7). Aucun réseau hors git.
cd /home/user/josan-app || exit 9
BR=$1; H=$2
# 22.12 (C2-GARDES-RETRAIT-4, point 7) : la PROD n'est plus figée (d38e6bccfa) : ligne 1 de PROD-SHA du bus, lue après un fetch
git fetch -q origin "+refs/heads/reprise/plan-1217:refs/remotes/origin/reprise/plan-1217"
PROD=$(git show origin/reprise/plan-1217:docs/plan-1217/PROD-SHA | head -1 | cut -c1-40); [ -n "$PROD" ] || { echo "PROD-SHA illisible"; exit 5; }
echo "prod=$(git rev-parse --short=10 $PROD)"
R=$(git ls-remote origin "refs/heads/$BR" | cut -c1-40)
echo "ls-remote=$R"
case "$R" in $H*) echo "ls-remote OK";; *) echo "LS-REMOTE DIFFERENT"; exit 3;; esac
git fetch -q origin "refs/heads/$BR" || exit 4
H=$(git rev-parse "$H")
MB=$(git merge-base $H $PROD); [ -n "$3" ] && MB=$(git rev-parse $3); echo "merge-base prod=$(git rev-parse --short=10 $MB) contient_prod=$([ "$MB" = "$(git rev-parse $PROD)" ] && echo oui || echo non)"
TETES=$(git show origin/reprise/plan-1217:docs/plan-1217/PRETS.md | grep -E 'PRÊT \(train 7\)' | grep -oE '@[0-9a-f]{10}' | tr -d @ | awk '!s[$0]++')   # 22.12 : PRETS.md lu sur le bus fetché (plus de /home/user/bus)
for T in $PROD $TETES $EXTRA; do
  git cat-file -e $T 2>/dev/null || { echo "  $T absent"; continue; }
  if git merge-base --is-ancestor $T $H; then continue; fi
  if git merge-base --is-ancestor $H $T; then echo "  $T CONTIENT deja la tete"; continue; fi
  O=$(git merge-tree --write-tree --name-only $T $H 2>&1); rc=$?
  if [ $rc -ne 0 ]; then echo "  CONFLIT avec $T : $(printf '%s\n' "$O" | sed -n '2,/^$/p' | grep -v '^$' | tr '\n' ' ')"; fi
done
echo "merge-tree fini"
echo "noms_paie=$(git diff --name-only $MB $H | grep -ciE 'lohn|abwesenheitenview|vertretungquelle|malohnsicht|(^|/)woche\.js$')"
echo "fichiers=$(git diff --name-only $MB $H | wc -l) supprimes=$(git diff --name-only --diff-filter=D $MB $H | wc -l) commits=$(git rev-list --count $MB..$H)"
EP=$(git diff --name-only $MB $H | grep -cE '(^|/)(App\.jsx|AssistentFrage[^/]*|ZwillingModulBand[^/]*|MeinZwilling\.jsx|V2MeinZwilling\.jsx|LeitstandPremium[^/]*|planZwilling[^/]*|NetzCockpit[^/]*|KraftstoffLeitstand[^/]*|PlanspielTor[^/]*|f5bAppHosts\.js|styles\.js)$')
echo "epingles_touches=$EP"
D=$(git diff -U0 $MB $H)   # 22.12 (point 9) : plus d'exclusion de paie, le diff entier est lu
A=$(printf '%s\n' "$D" | grep -E '^\+[^+]')
echo "ajouts_dangereux=$(printf '%s\n' "$A" | grep -cE 'writeFileSync|unlinkSync|rmSync|mkdirSync|copyFileSync|execSync|spawnSync|child_process|\.skip(If)?\(|\.only\(|createServer|pglite|PGlite')"
printf '%s\n' "$A" | grep -nE 'writeFileSync|unlinkSync|rmSync|mkdirSync|copyFileSync|execSync|spawnSync|child_process|\.skip(If)?\(|\.only\(|createServer|pglite|PGlite' | cut -c1-160 | head -8
echo "ui_px=$(printf '%s\n' "$A" | grep -E '[0-9]px' | grep -vcE '(^|[^0-9])1px')  ui_select=$(printf '%s\n' "$A" | grep -cE '<select')  lookbehind=$(printf '%s\n' "$A" | grep -cE '\(\?<[=!]')"
echo "-- cles concept ajoutees et ligne plan.js :"
for K in $(printf '%s\n' "$A" | grep -oE 'concept:v2_[a-z0-9_]+_12[0-9]{2}' | sort -u); do
  neu=$(git show $PROD:src/modules/zwillingRegler/leitstand/fichenIndex.json | grep -c "\"$K\"")
  [ "$neu" != 0 ] && continue
  n=$(git show $H:src/modules/v2/pilot/plan.js | grep -c "$K")
  f=$(git grep -l "$K" $H -- docs/schalter 2>/dev/null | wc -l)
  echo "  NOUVELLE $K plan.js=$n fiche=$f"
done
