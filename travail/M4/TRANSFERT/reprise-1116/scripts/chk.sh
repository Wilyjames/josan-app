#!/bin/bash
cd /home/user/josan-app
P=origin/coord/train-ecrans-5
for x in "$@"; do
  if git rev-parse -q --verify "$x^{commit}" >/dev/null 2>&1; then r="$x"; elif git rev-parse -q --verify "origin/$x^{commit}" >/dev/null; then r="origin/$x"; else echo "$x: INCONNU"; continue; fi
  if git merge-base --is-ancestor $r $P; then echo "$x: ANCETRE-PROD"; continue; fi
  s=""
  git merge-base --is-ancestor $r 945914d17c && s="$s squash38"
  git merge-base --is-ancestor $r origin/a/train39-1113 && s="$s train39"
  git merge-base --is-ancestor $r origin/a/train39b-1113 && s="$s train39b"
  F=$(git diff --name-only $P...$r -- src supabase | grep -v __tests__)
  n=$(echo "$F" | grep -c .); d=0; [ $n -gt 0 ] && d=$(git diff --name-only $P $r -- $F | grep -c .)
  echo "$x: HORS-ANC [$s ] fichiers src/supa(hors tests) $n, différents de la prod $d : $(git diff --name-only $P $r -- $F | head -3 | tr '\n' ' ')"
done
