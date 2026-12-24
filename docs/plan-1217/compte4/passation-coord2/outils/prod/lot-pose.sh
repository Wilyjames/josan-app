#!/bin/bash
# lot-pose.sh <sha> <zweig> '<ein satz>' : EIN Lot, EINE Veröffentlichung (Auftrag des Chefs, 24.12., 06:51)
S=/tmp/claude-0/s/431028195639/scratchpad; W=$S/wt-h94; SHA=$1; N=$2; T=$3; L=$S/prod/lots; mkdir -p $L
sag() { echo "$(date +%H:%M:%S) $*"; }
cd $W || exit 1
[ -z "$(git status --porcelain | head -1)" ] || { sag "STOPP Baum nicht sauber"; exit 1; }
VOR=$(git rev-parse HEAD); git fetch -q origin
git cat-file -e "$SHA^{commit}" 2>/dev/null || { sag "STOPP $SHA unbekannt"; exit 1; }
git checkout -q -b c2/$N || { sag "STOPP Zweig c2/$N gibt es schon"; exit 1; }
if ! git -c user.name=COMPTE2 -c user.email=compte2@bus merge --no-ff --no-commit "$SHA" > $L/$N-merge.txt 2>&1; then
  U=$(git diff --name-only --diff-filter=U); [ -n "$U" ] && { sag "STOPP Konflikt:"; echo "$U" | head -20; exit 2; }
fi
git diff --cached --quiet && { sag "STOPP nichts Neues"; git merge --abort 2>/dev/null; exit 3; }
sag "Lot $N : $(git diff --cached --stat | tail -1)"
LB=$(git grep -nE '\(\?<[=!]' -- 'src/**/*.js' 'src/**/*.jsx' ':!src/**/__tests__/**' ':!src/__tests__/**' | cut -c1-140); [ -n "$LB" ] && { sag "STOPP Lookbehind"; echo "$LB"; exit 4; }
git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q -F - <<M
$N : $T ($SHA), ein Lot, eine Veröffentlichung

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_013TyqLHrk3FbtwnUwvU93ET
M
NEU=$(git rev-parse --short=11 HEAD); timeout 120 git push -q -u origin HEAD:refs/heads/c2/$N 2>/dev/null || { sag "STOPP Hochladen"; exit 5; }
git diff --name-only $VOR HEAD -- 'src/*.js' 'src/*.jsx' | grep -v __tests__ > $L/$N-src.txt
for z in staging prod; do
  bash $S/prod/pose-los.sh $z $W > $L/$N-$z.txt 2>&1
  grep -q "STARTET SAUBER" $L/$N-$z.txt || { sag "STOPP $z"; grep -vE "^(real|user|sys)" $L/$N-$z.txt | tail -6 | cut -c1-200; exit 6; }
  sag "$z fertig : $NEU"
done
sag "IN PRODUKTION $N $NEU"
