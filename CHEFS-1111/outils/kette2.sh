#!/bin/bash
# chaîne LAUF 4 — chaque étape, code nu
S="$1"; cd "$2"
run(){ local n="$1"; shift; "$@" > "$S/kette-$n.log" 2>&1; echo "$n $?"; }
p=0; prev=""
while :; do p=$((p+1)); node scripts/v10/lauf4/kontrollen.mjs > "$S/kette-kontrollen.log" 2>&1; c=$?; cur=$(git status --short docs src | grep -v worktrees | md5sum; git diff docs | md5sum); [ "$cur" = "$prev" ] && break; prev="$cur"; [ $p -ge 6 ] && break; done
echo "kontrollen $c passages=$p"
run liens node scripts/v10/lauf4/liens.mjs
run liens-plan node scripts/v10/lauf4/liens.mjs --plan
run liens-tabellen node scripts/v10/lauf4/liens.mjs --tabellen
run liens-ancres node scripts/v10/lauf4/liens.mjs --ancres
run profil-tage node scripts/v10/lauf4/profil-tage.mjs
run joubar node scripts/v10/lauf4/joubar.mjs
run leseplan node scripts/v10/lauf4/ecran/leseplan.mjs
run la-tabelle node scripts/v10/lauf4/leser-anker.mjs --tabelle
run la-v3 node scripts/v10/lauf4/leser-anker.mjs --lots v3 --tabelle
run la-kontrolle node scripts/v10/lauf4/leser-anker.mjs --lots kontrolle --tabelle
run la-poser node scripts/v10/lauf4/leser-anker-poser.mjs
node scripts/v10/lauf4/liens.mjs --plan --controle > "$S/porte1.log" 2>&1; echo "porte-controle $?"
node scripts/v10/lauf4/refus-motif-leer.mjs > "$S/porte2.log" 2>&1; echo "porte-refus $?"
