#!/bin/bash
# POSE HF-TEXTE lot 2 : front ce5534b662 (dok/hf-tuiles-1215) staging puis prod. Clé hotfix:texte_1214 déjà « an ».
set -u
cd /home/user/bus || exit 1
export POSE_DIR=/home/user/pose
SHA=ce5534b662
BR=dok/hf-tuiles-1215
cp /home/user/bus/travail/M4/controle/carte-prod-abdkey-plus5.json /home/user/pose/carte-prod-tuiles-avant.json
bash travail/M8/outils-pose/dg-m8.sh staging tuiles $BR $SHA 7596edb5c0 > /home/user/pose/dg-tuiles-stg.log 2>&1
echo "stg=$?"
rm -rf /home/user/wt-dg-tuiles*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|FIN|STOP" /home/user/pose/dg-tuiles-stg.log | cut -c1-200 | tail -3
bash travail/M8/outils-pose/dg-m8.sh production tuiles $BR $SHA 7596edb5c0 /home/user/pose/carte-prod-tuiles-avant.json > /home/user/pose/dg-tuiles-prod.log 2>&1
echo "prod=$?"
rm -rf /home/user/wt-dg-tuiles*
git -C /home/user/josan-app worktree prune
grep -E "VERDICT|\+5|erreur|FIN|STOP" /home/user/pose/dg-tuiles-prod.log | cut -c1-200 | tail -6
grep -A4 "lignes d'erreur" /home/user/pose/dg-tuiles-prod.log | cut -c1-200 | head -6
