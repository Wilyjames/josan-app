#!/bin/bash
# POSE lot revue : front 1134baef47 (dok/revue-1215 = ce5534b662 + TERRAIN + KOMM + LN) staging puis prod, puis 3 clés
set -u
cd /home/user/bus || exit 1
export POSE_DIR=/home/user/pose
SHA=1134baef47
BR=dok/revue-1215
BASE=ce5534b662
cp /home/user/bus/travail/M4/controle/carte-prod-tuiles-ce5534b662-plus5.json /home/user/pose/carte-prod-rev-avant.json
bash travail/M8/outils-pose/dg-m8.sh staging rev $BR $SHA $BASE > /home/user/pose/dg-rev-stg.log 2>&1
rc=$?; echo "stg=$rc"
rm -rf /home/user/wt-dg-rev*; git -C /home/user/josan-app worktree prune
grep -E "VERDICT|FIN|STOP" /home/user/pose/dg-rev-stg.log | cut -c1-200 | tail -3
[ $rc = 0 ] || exit 1
bash travail/M8/outils-pose/dg-m8.sh production rev $BR $SHA $BASE /home/user/pose/carte-prod-rev-avant.json > /home/user/pose/dg-rev-prod.log 2>&1
rc=$?; echo "prod=$rc"
rm -rf /home/user/wt-dg-rev*; git -C /home/user/josan-app worktree prune
grep -E "VERDICT|\+5|erreur|FIN|STOP" /home/user/pose/dg-rev-prod.log | cut -c1-200 | tail -6
[ $rc = 0 ] || exit 2
AV=$(ls -t /home/user/bus/travail/M4/controle/carte-prod-rev*plus5.json | head -1)
echo "avant cle: $AV"
K="hotfix:stunden_einmal_1215,hotfix:wirkung_datum_1215,hotfix:neue_baustelle_paar_1215"
node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));for(const k of process.argv[2].split(","))a[k]="an";fs.writeFileSync("/home/user/pose/carte-prod-rev-cible.json",JSON.stringify(a,null,0));' "$AV" "$K"
WT=/home/user/wt-rev SHA=$SHA REF=$BASE bash travail/M8/outils-pose/sg-m8.sh production revkey "$K" "$AV" /home/user/pose/carte-prod-rev-cible.json > /home/user/pose/sg-rev.log 2>&1
echo "key=$?"
tail -6 /home/user/pose/sg-rev.log | cut -c1-200
