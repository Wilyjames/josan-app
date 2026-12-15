#!/bin/bash
cd /home/user/josan-app
export TZ=Europe/Berlin
L=/tmp/claude-0/s/708457667897/scratchpad/chaine; mkdir -p $L
for pass in 1 2 3; do
  k=0
  while :; do k=$((k+1)); b=$( (git diff; git status --porcelain) | md5sum); node scripts/v10/lauf4/kontrollen.mjs > $L/k-$pass-$k.log 2>&1; echo "pass $pass kontrollen#$k rc=$?"; a=$( (git diff; git status --porcelain) | md5sum); [ "$b" = "$a" ] && break; [ $k -ge 8 ] && break; done
  i=0
  for c in "liens.mjs" "liens.mjs --plan" "profil-tage.mjs" "joubar.mjs" "ecran/leseplan.mjs"; do
    i=$((i+1)); node scripts/v10/lauf4/$c > "$L/q$pass-$i.log" 2>&1; echo "pass $pass $c rc=$?"
  done
  git diff --stat | cat
done
node scripts/v10/lauf4/liens.mjs --plan --controle; echo "controle rc=$?"
node scripts/v10/lauf4/refus-motif-leer.mjs; echo "refus rc=$?"
