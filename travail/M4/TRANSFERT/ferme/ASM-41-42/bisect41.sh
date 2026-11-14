#!/bin/bash
# bissection par banc sur la chaîne first-parent du 41 ; ~/base comme arbre jetable
cd ~/base; . ~/ferme/envbanc.sh; export TZ=Europe/Berlin
LIST=$(git -C ~/v41 rev-list --first-parent --reverse e0744362ca..202fb77b83)
mapfile -t C <<<"$LIST"; echo "commits: ${#C[@]}"
red(){ git checkout -q --detach $1; env $UNSET npx vitest run $2 -t "$3" >/tmp/claude-0/bis.log 2>&1; grep -q 'Tests .*failed' /tmp/claude-0/bis.log; }
while IFS='|' read -r f t; do
  lo=0; hi=$((${#C[@]}-1))
  red ${C[$hi]} "$f" "$t" || { echo "$f : pas rouge en tête"; continue; }
  red e0744362ca "$f" "$t" && { echo "$f : déjà rouge sur e0744362ca"; continue; }
  while [ $lo -lt $hi ]; do m=$(((lo+hi)/2)); if red ${C[$m]} "$f" "$t"; then hi=$m; else lo=$((m+1)); fi; done
  echo "$f : premier rouge = $(git -C ~/v41 log -1 --format='%h %s' ${C[$lo]} | cut -c1-160)"
done <<'L'
src/__tests__/beiseite/rollenlisten-auf-rechte.test.js|⑥ Anträge
src/__tests__/daten/fileindex-loeschwege.test.js|die acht Löschwege
src/__tests__/fix-tank/demo-welt-netz.test.js|supabase.js passe chaque requête
src/__tests__/lauf4/banc-spielen.test.js|aucun geste de sende/sendeAlle
L
git checkout -q --detach e0744362ca; echo FINI
