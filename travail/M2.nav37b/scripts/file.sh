#!/usr/bin/env bash
# lit file.txt à chaque tour ; joue la première ligne dont out/<etiq>-tete/rc n'existe pas
S=<scratchpad>

while true; do
  L=$(while read e n h l; do [ -n "$e" ] && [ ! -f $S/out/$e-tete/rc ] && { echo "$e $n $h $l"; break; }; done < $S/file.txt)
  [ -z "$L" ] && { echo "$(date -u +%H:%M) file vide"; break; }
  set -- $L; echo "$(date -u +%H:%M) début $1"; bash $S/wt.sh $2 $3 && MW=3 bash $S/jouer.sh /home/user/wt/$2 $4 $1-tete; echo "$(date -u +%H:%M) fin $1 $(cat $S/out/$1-tete/rc)"
done
