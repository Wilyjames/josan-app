#!/usr/bin/env bash
# lit file.txt à chaque tour ; joue la première ligne dont out/<etiq>-tete/rc n'existe pas ;
# puis rejoue seuls les rouges (out/<etiq>-r) et efface le worktree (place disque).
S=/tmp/claude-0/-home-user-josan-app/1ac5ed34-f184-5271-b076-ef240dec940a/scratchpad
while true; do
  L=$(while read e n h l; do [ -n "$e" ] && [ ! -f $S/out/$e-tete/rc ] && { echo "$e $n $h $l"; break; }; done < $S/file.txt)
  [ -z "$L" ] && { echo "$(date -u +%H:%M) file vide"; break; }
  set -- $L; echo "$(date -u +%H:%M) début $1"
  if ! bash $S/wt.sh $2 $3; then echo "$(date -u +%H:%M) WT ECHEC $1"; mkdir -p $S/out/$1-tete; echo "rc=wt" > $S/out/$1-tete/rc; continue; fi
  MW=3 bash $S/jouer.sh /home/user/wt/$2 $4 $1-tete; echo "$(date -u +%H:%M) fin $1 $(cat $S/out/$1-tete/rc)"
  node -e 'const r=require(process.argv[1]);for(const t of r.testResults)if(t.status!=="passed")console.log(t.name.replace(/^.*\/wt\/[^/]+\//,""))' $S/out/$1-tete/res.json > $S/out/$1-tete/rouges.txt 2>/dev/null
  if [ -s $S/out/$1-tete/rouges.txt ]; then MW=1 bash $S/jouer.sh /home/user/wt/$2 $S/out/$1-tete/rouges.txt $1-r; echo "$(date -u +%H:%M) rejeu $1 fait"; fi
  [ "$2" != prod ] && (cd /home/user/josan-app && git worktree remove --force /home/user/wt/$2 && git worktree prune)
done
