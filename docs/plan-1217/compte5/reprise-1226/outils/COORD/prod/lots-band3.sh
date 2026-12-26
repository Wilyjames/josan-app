#!/bin/bash
# lots-band.sh : Fließband. Ein Los = eine Veröffentlichung. Das nächste Los geht in die Testumgebung, sobald das vorige in der Produktion seine Prüfung hinter sich hat.
# Warteschlange : lots/reihe.txt, Zeilen sha|zweig|satz ; erledigte stehen in lots/fertig.txt ; Protokoll lots/band.txt
S=/tmp/claude-0/s/982755148180/scratchpad; L=$S/prod/lots; Q=$L/reihe.txt; D=$L/fertig.txt; B=($S/wt-h94 $S/wt-hotma); G=(git -c user.name=COMPTE2 -c user.email=compte2@bus); touch $Q $D
sag() { echo "$(date +%H:%M:%S) $*" | tee -a $L/band.txt; }
while pgrep -f "prod/lot-pose.sh" >/dev/null; do sleep 2; done
VOR=${1:-$(git -C $S/wt-h94 rev-parse HEAD)}; i=${2:-1}; PP=""; PN=""
prod_ende() { [ -n "$PP" ] || return 0; wait $PP; if grep -q "STARTET SAUBER" $L/$PN-prod.txt; then sag "IN PRODUKTION $PN $PS"; PP=""; return 0; fi; sag "HALT Produktion $PN"; grep -vE "^(real|user|sys)" $L/$PN-prod.txt | tail -5 | cut -c1-200; exit 7; }
if [ -n "$START_N" ]; then : > /tmp/pose-prod.log; bash $S/prod/pose-los.sh prod $START_W > $L/$START_N-prod.txt 2>&1 & PP=$!; PN=$START_N; PS=$START_S; fi
while true; do
  Z=$(grep -vxFf $D $Q | grep -v '^#' | grep '|' | head -1)
  if [ -z "$Z" ]; then [ -n "$PP" ] && { prod_ende; continue; }; break; fi
  IFS='|' read -r SHA N T <<< "$Z"; W=${B[$((i%2))]}; cd $W || exit 1; echo "$Z" >> $D
  [ -z "$(git status --porcelain --untracked-files=no | head -1)" ] || { sag "HALT $W nicht sauber"; prod_ende; exit 1; }
  git fetch -q origin 2>/dev/null; git cat-file -e "$SHA^{commit}" 2>/dev/null || { sag "STOPP $N : $SHA unbekannt"; continue; }
  git checkout -q -B c2/$N $VOR || { sag "HALT Zweig $N"; prod_ende; exit 1; }
  if ! bash $S/prod/merge1.sh "$SHA" > $L/$N-merge.txt 2>&1; then sag "STOPP $N : $(tail -1 $L/$N-merge.txt | cut -c1-300)"; git merge --abort; continue; fi
  git diff --cached --quiet && { sag "STOPP $N : nichts Neues"; git merge --abort 2>/dev/null; continue; }
  ST=$(git diff --cached --stat | tail -1); LB=$(git grep -nE '\(\?<[=!]' -- 'src/**/*.js' 'src/**/*.jsx' ':!src/**/__tests__/**' ':!src/__tests__/**' | cut -c1-140); [ -n "$LB" ] && { sag "STOPP $N : Lookbehind $LB"; git merge --abort; continue; }
  MIG=$(git diff --cached --name-only --diff-filter=A -- supabase/migrations | grep -oE '[0-9]{14}' | tr '\n' ' ')
  "${G[@]}" commit -q -F - <<M
$N : $T ($SHA), ein Lot, eine Veröffentlichung

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w
M
  NEU=$(git rev-parse --short=11 HEAD); for k in 1 2 3; do timeout 120 git push -q -u origin HEAD:refs/heads/c2/$N 2>/dev/null && break; [ $k = 3 ] && { sag "HALT $N : Hochladen"; prod_ende; exit 5; }; sleep 4; done
  git diff --name-only $VOR HEAD -- 'src/*.js' 'src/*.jsx' | grep -v __tests__ > $L/$N-src.txt
  sag "$N $NEU :$ST${MIG:+ · Migrationen $MIG}"
  if [ -n "$PP" ]; then until grep -q "⑤" /tmp/pose-prod.log 2>/dev/null || ! kill -0 $PP 2>/dev/null; do sleep 2; done; fi
  bash $S/prod/pose-los.sh staging $W > $L/$N-staging.txt 2>&1
  grep -q "STARTET SAUBER" $L/$N-staging.txt || { sag "HALT Test $N"; grep -vE "^(real|user|sys)" $L/$N-staging.txt | tail -5 | cut -c1-200; prod_ende; exit 6; }
  sag "$N Test fertig"; prod_ende
  while [ -e $L/WARTE-PROD ]; do sleep 3; done
  : > /tmp/pose-prod.log; bash $S/prod/pose-los.sh prod $W > $L/$N-prod.txt 2>&1 & PP=$!; PN=$N; PS=$NEU; VOR=$(git rev-parse HEAD); i=$((i+1))
done
sag "REIHE LEER"
