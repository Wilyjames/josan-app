#!/bin/bash
# POSE Kette der Stunde en tête : front 32e078af07 (dok/kette-kopf-1215 = prod ce5534b662 + AUTO-RES bec9bc2251), staging puis prod, puis clé hotfix:kette_kopf_1215
set -u
cd /home/user/bus || exit 1
export POSE_DIR=/home/user/pose
SHA=32e078af07
BR=dok/kette-kopf-1215
BASE=ce5534b662
cp /home/user/bus/travail/M4/controle/carte-prod-tuiles-ce5534b662-plus5.json /home/user/pose/carte-prod-kk-avant.json
bash travail/M8/outils-pose/dg-m8.sh staging kk $BR $SHA $BASE > /home/user/pose/dg-kk-stg.log 2>&1
rc=$?
echo "stg=$rc"
rm -rf /home/user/wt-dg-kk*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|FIN|STOP" /home/user/pose/dg-kk-stg.log | cut -c1-200 | tail -3
[ $rc = 0 ] || exit 1
bash travail/M8/outils-pose/dg-m8.sh production kk $BR $SHA $BASE /home/user/pose/carte-prod-kk-avant.json > /home/user/pose/dg-kk-prod.log 2>&1
rc=$?
echo "prod=$rc"
rm -rf /home/user/wt-dg-kk*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|\+5|erreur|FIN|STOP" /home/user/pose/dg-kk-prod.log | cut -c1-200 | tail -6
[ $rc = 0 ] || exit 2
AV=$(ls -t /home/user/bus/travail/M4/controle/carte-prod-kk*plus5.json | head -1)
echo "avant cle: $AV"
node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));a["hotfix:kette_kopf_1215"]="an";fs.writeFileSync("/home/user/pose/carte-prod-kk-cible.json",JSON.stringify(a,null,0));' "$AV"
WT=/home/user/wt-kk SHA=$SHA REF=$BASE bash travail/M8/outils-pose/sg-m8.sh production kkkey "hotfix:kette_kopf_1215" "$AV" /home/user/pose/carte-prod-kk-cible.json > /home/user/pose/sg-kk.log 2>&1
echo "key=$?"
tail -6 /home/user/pose/sg-kk.log | cut -c1-200
