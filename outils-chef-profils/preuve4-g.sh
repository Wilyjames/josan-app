#!/usr/bin/env bash
S=/tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad
cd /home/user/josan-app; export BASE=$(git rev-parse --short=10 origin/a/garde-navigateur-1111); echo "BASE garde @$BASE"
cd $S; for s in ${SWITCHES:-s4}; do export SCHALTER_SQL=$S/schalter-$s.json; echo "##### $s $(date -u +%H:%M:%S)"
  for n in ${PROFILS:-verw-c verw-f verw-l off-f dispo-f dispo-c dispo-l gf-c gf-f gf-l off-l off-c ma-f ma-l ma-c tl-f tl-l tl-c lohn-f lohn-l lohn-c}; do echo "=== $n $(date -u +%H:%M:%S)"; PIEGE_LOG=$S/piege-s4-$n.log PIEGE_PORT=18999 $S/wt-chef/scripts/profils-1111/lanceur-sur.sh ./rejeu-t33-sf.sh $n "preuve $s (garde A)" 2>&1; done
  echo "##### $s-FIN $(date -u +%H:%M:%S)"; done; echo PREUVE4-FIN
