#!/usr/bin/env bash
# Tour de preuve : base = garde A (contient la prod), un piège par profil, sondes par vitest seulement.
# ARRÊT dans le script (M2 07:23Z §1) : au premier N > 0, au premier banc de sondes cassé, ou au premier verdict
# de sonde ≠ ATTENDU (si ATTENDU est donné). Code de sortie 9 = arrêt.
S=/tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad
cd /home/user/josan-app; export BASE=$(git rev-parse --short=10 ${BASE_REF:-origin/a/garde-navigateur-1111}); echo "BASE @$BASE (${BASE_REF:-garde})"
cd $S; for s in ${SWITCHES:-s4}; do export SCHALTER_SQL=$S/schalter-$s.json; echo "##### $s $(date -u +%H:%M:%S)"
  for n in ${PROFILS:-verw-c verw-f verw-l off-f dispo-f dispo-c dispo-l gf-c gf-f gf-l off-l off-c ma-f ma-l ma-c tl-f tl-l tl-c lohn-f lohn-l lohn-c}; do
    echo "=== $n $(date -u +%H:%M:%S)"
    o=$(PIEGE_LOG=$S/piege-$s-$n.log PIEGE_PORT=18999 $S/wt-chef/scripts/profils-1111/lanceur-sur.sh ./rejeu-v.sh $n "preuve $s (garde A, sondes vitest)" 2>&1); echo "$o"
    if echo "$o" | grep -qE "tentatives sortantes : [1-9]|STOP-ECART|GARDE-ABSENTE|CONFLIT"; then echo "##### ARRÊT $s/$n $(date -u +%H:%M:%S)"; exit 9; fi
  done
  echo "##### $s-FIN $(date -u +%H:%M:%S)"; done; echo PREUVE4-FIN
