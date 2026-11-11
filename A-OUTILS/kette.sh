#!/bin/bash
R=$1; O=$2; cd $R || exit 9
prev=""; n=0
while :; do n=$((n+1)); node scripts/v10/lauf4/kontrollen.mjs > $O/k$n.log 2>&1; e=$?
  ch=$(git status --porcelain | grep "kontrolle.json" | md5sum); echo "kontrollen passage $n EXIT=$e"
  [ "$ch" = "$prev" ] && break; prev=$ch; [ $n -ge 5 ] && break; done
echo "kontrollen passages=$n"
for c in "liens.mjs" "liens.mjs --plan" "liens.mjs --tabellen" "liens.mjs --ancres" "profil-tage.mjs" "joubar.mjs" "ecran/leseplan.mjs" "leser-anker.mjs --tabelle" "leser-anker.mjs --lots v3 --tabelle" "leser-anker.mjs --lots kontrolle --tabelle" "leser-anker-poser.mjs"; do
  f=$(echo "$c" | tr ' /-' '___'); node scripts/v10/lauf4/$c > $O/c_$f.log 2>&1; echo "$c EXIT=$?"; done
node scripts/v10/loi/wortlaut-abdeckung.mjs > $O/wa.log 2>&1; echo "wortlaut-abdeckung EXIT=$?"; node scripts/echtzeit-karte.mjs > $O/ek.log 2>&1; echo "echtzeit-karte EXIT=$?"
node scripts/v10/lauf4/liens.mjs --plan --controle > $O/p1.log 2>&1; echo "PORTE liens --plan --controle EXIT=$?"
node scripts/v10/lauf4/refus-motif-leer.mjs > $O/p2.log 2>&1; echo "PORTE refus-motif-leer EXIT=$?"
