#!/usr/bin/env bash
S=/tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad
cd /home/user/josan-app && git fetch -q origin m2/train33-candidat-1111
export BASE=$(git rev-parse --short=10 origin/m2/train33-candidat-1111); export WAGONS=""
echo "CANDIDAT SEUL @$BASE $(date -u +%H:%MZ)"
cd $S; for n in verw-c verw-f verw-l off-f dispo-f dispo-c dispo-l gf-c gf-f gf-l off-l off-c ma-f ma-l ma-c tl-f tl-l tl-c lohn-f lohn-l lohn-c; do
  echo "=== $n $(date -u +%H:%M:%S)"; SCHALTER_AN=$(cat schalter-EIN-prod.txt) ./rejeu-c2.sh $n "cand33" 2>&1
done; echo CAND33-FIN
