#!/bin/bash
# allumer.sh <fichier clés> : une clé à la fois en production, sg-m8, arrêt au premier STOP
S=/home/user/pose; C=/home/user/bus/travail/M4/controle; LST=$1; R=$S/allumage-pose1-prod-1213.txt
AV=$S/carte-allumage-depart.json
cd /home/user/bus && REPO=/home/user/wt-cand node outils/m4/carte-md5.mjs production $AV >/dev/null || exit 9
i=0
while read -r k; do
  [ -z "$k" ] && continue
  v=x
  [ "$v" = an ] && { echo "$k déjà an" >>$R; continue; }
  i=$((i+1)); tag=${PFX:-r1k}$(printf %02d $i)
  CI=$S/carte-cible-$tag.json
  node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));for(const c of process.argv[2].split(","))a[c]="an";fs.writeFileSync(process.argv[3],JSON.stringify(a))' $AV "$k" $CI
  CHANGE_AUS=1 WT=${WT:-/home/user/wt-cand} SHA=${SHA:-7753802f0f} REF=9686091ea6 POSE_DIR=$S bash /home/user/bus/travail/M8/outils-pose/sg-m8.sh production $tag "$k" $AV $CI > /dev/null 2>&1
  rc=$?
  echo "$(date -u +%T)Z $k rc=$rc $(grep -E 'cmp-paie production AVANT|cmp prod|carte après = cible|cloches|STOP' $S/sg-production-$tag.txt | tr '\n' ' ')" >>$R
  [ $rc -ne 0 ] && { echo "ARRET sur $k" >>$R; exit 1; }
  AV=$C/carte-prod-$tag-plus5.json
done < $LST
echo "FIN ALLUMAGE $(date -u +%T)Z" >>$R
