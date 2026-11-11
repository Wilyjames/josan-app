#!/usr/bin/env bash
for n in verw-c verw-f verw-l off-f dispo-f dispo-c dispo-l gf-c gf-f gf-l off-l off-c ma-f ma-l ma-c tl-f tl-l tl-c lohn-f lohn-l lohn-c; do
  echo "=== $n $(date -u +%H:%M:%S)"; /tmp/claude-0/-home-user-josan-app/2fdf25a7-e172-53c0-b1bb-0b93f8cfefb2/scratchpad/rejeu.sh $n "EXPRESS 31q + interrupteurs EIN de la prod (37 cles)" 2>&1 | tail -12
done
echo PILOTE-FIN
