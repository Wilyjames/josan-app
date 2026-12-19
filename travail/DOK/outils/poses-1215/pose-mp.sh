#!/bin/bash
# POSE Machbarkeit/Abdeckung (revue ChatGPT 1, 3, 6 + erreur jour/semaine) : front 9c9396ede7 (dok/machbarkeit-1215 = 0e676f35de + AUTO-PLAN 4a4e74418b), staging puis prod, puis clé hotfix:machbarkeit_paar_1215
set -u
cd /home/user/bus || exit 1
export POSE_DIR=/home/user/pose
SHA=d9fc6c4134
BR=dok/machbarkeit-1215
BASE=0e676f35de
AV0=$(ls -t /home/user/bus/travail/M4/controle/carte-prod-zpkey*plus5.json | head -1)
echo "carte avant prod: $AV0"
cp "$AV0" /home/user/pose/carte-prod-mp-avant.json
bash travail/M8/outils-pose/dg-m8.sh staging mp $BR $SHA $BASE > /home/user/pose/dg-mp-stg.log 2>&1
rc=$?
echo "stg=$rc"
rm -rf /home/user/wt-dg-mp*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|FIN|STOP" /home/user/pose/dg-mp-stg.log | cut -c1-200 | tail -3
[ $rc = 0 ] || exit 1
bash travail/M8/outils-pose/dg-m8.sh production mp $BR $SHA $BASE /home/user/pose/carte-prod-mp-avant.json > /home/user/pose/dg-mp-prod.log 2>&1
rc=$?
echo "prod=$rc"
rm -rf /home/user/wt-dg-mp*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|\+5|erreur|FIN|STOP" /home/user/pose/dg-mp-prod.log | cut -c1-200 | tail -6
[ $rc = 0 ] || exit 2
AV=$(ls -t /home/user/bus/travail/M4/controle/carte-prod-mp-*plus5.json | head -1)
echo "avant cle: $AV"
node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));a["hotfix:machbarkeit_paar_1215"]="an";fs.writeFileSync("/home/user/pose/carte-prod-mp-cible.json",JSON.stringify(a,null,0));' "$AV"
WT=/home/user/wt-mp SHA=$SHA REF=$BASE bash travail/M8/outils-pose/sg-m8.sh production mpkey "hotfix:machbarkeit_paar_1215" "$AV" /home/user/pose/carte-prod-mp-cible.json > /home/user/pose/sg-mp.log 2>&1
echo "key=$?"
tail -6 /home/user/pose/sg-mp.log | cut -c1-200
