#!/bin/bash
# POSE Abdeckung v3 : front 7596edb5c0 staging puis prod, puis clé hotfix:abdeckung_1214
set -u
cd /home/user/bus || exit 1
export POSE_DIR=/home/user/pose
SHA=7596edb5c0
BR=dok/abdeckung-1215
cp /home/user/bus/travail/M4/controle/carte-prod-hflage-8a6fe88474-plus5.json /home/user/pose/carte-prod-abd-avant.json
bash travail/M8/outils-pose/dg-m8.sh staging abd $BR $SHA 8a6fe88474 > /home/user/pose/dg-abd-stg.log 2>&1
echo "stg=$?"
rm -rf /home/user/wt-dg-abd*
git -C /home/user/josan-app worktree prune
tail -2 /home/user/pose/dg-abd-stg.log | cut -c1-200
bash travail/M8/outils-pose/dg-m8.sh production abd $BR $SHA 8a6fe88474 /home/user/pose/carte-prod-abd-avant.json > /home/user/pose/dg-abd-prod.log 2>&1
rc=$?
echo "prod=$rc"
rm -rf /home/user/wt-dg-abd*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|\+5|erreur" /home/user/pose/dg-abd-prod.log | cut -c1-200 | tail -5
[ $rc = 0 ] || exit 2
AV=$(ls -t /home/user/bus/travail/M4/controle/carte-prod-abd*plus5.json | head -1)
echo "avant cle: $AV"
node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1]));a["hotfix:abdeckung_1214"]="an";fs.writeFileSync("/home/user/pose/carte-prod-abd-cible.json",JSON.stringify(a,null,0));' "$AV"
WT=/home/user/wt-abd SHA=$SHA REF=8a6fe88474 bash travail/M8/outils-pose/sg-m8.sh production abdkey "hotfix:abdeckung_1214" "$AV" /home/user/pose/carte-prod-abd-cible.json > /home/user/pose/sg-abd.log 2>&1
echo "key=$?"
tail -4 /home/user/pose/sg-abd.log | cut -c1-200
