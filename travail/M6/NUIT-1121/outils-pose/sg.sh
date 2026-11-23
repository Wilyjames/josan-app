#!/usr/bin/env bash
# sg.sh <tag> <carte-avant-relue.json> <carte-cible.json>  — UN geste prod = UN groupe (un seul UPDATE, jamais DELETE).
# Clés = différence avant→cible (toutes neuves ou changées, aucune retirée sinon STOP).
set -u
S=/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad; B=/home/user/bus
tag=$1; AV=$2; CI=$3; O=$S/sg-$tag.txt; : > $O
J=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const o={};for(const k of Object.keys(a)) if(!(k in b)){console.error("RETRAIT "+k);process.exit(5)};for(const k of Object.keys(b)) if(a[k]!==b[k]) o[k]=b[k];console.log(JSON.stringify(o))' $AV $CI) || { echo "STOP : la cible retire une clé" | tee -a $O; exit 5; }
echo "clés : $J" >> $O
cd /home/user/wt-pose
REPO=/home/user/wt-pose node $B/outils/m4/carte-md5.mjs production $S/carte-avant-$tag.json >> $O
R0=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const d=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(a[k]!==b[k]) d.push(k);console.log(d.length?"DIFF "+d.join(" "):"EGAL")' $S/carte-avant-$tag.json $AV)
[[ "$R0" == EGAL ]] || { echo "STOP : carte réelle ≠ dernière carte relue : $R0" | tee -a $O; exit 3; }
T=$(date -u +%Y-%m-%dT%H:%M:%SZ); echo "POSE $T : groupe $tag" >> $O
node scripts/v10/balayage/sql-mondes.mjs production "update public.app_config set value = value || '$J'::jsonb where key='read_from'" >> $O 2>&1
C=$B/travail/M4/controle/carte-prod-$tag-plus5.json
REPO=/home/user/wt-pose node $B/outils/m4/carte-md5.mjs production $C >> $O
R=$(node -e 'const fs=require("fs");const a=JSON.parse(fs.readFileSync(process.argv[1])),b=JSON.parse(fs.readFileSync(process.argv[2]));const d=[];for(const k of new Set([...Object.keys(a),...Object.keys(b)])) if(a[k]!==b[k]) d.push(k);console.log(d.length?"DIFF "+d.join(" "):"EGAL "+Object.keys(a).length)' $C $CI)
if [[ "$R" == EGAL* ]]; then echo "carte = CIBLE clé par clé ($(basename $CI), ${R#EGAL } clés)" >> $O; else echo "STOP : carte ≠ cible : $R" | tee -a $O; cat $O; exit 4; fi
(cd /home/user/wt-skript && timeout 400 node scripts/daten/cmp-paie-nov.mjs 1b24a72e31 HEAD --monde production --monat 2026-11 2>&1 | tail -1) >> $O
bash $S/plus5c.sh "$(date -u -d "$T +5 min" +%Y-%m-%dT%H:%M:%SZ)" $S/plus5-$tag.txt
P=$S/plus5-$tag.txt
e=$(grep -E "^\s+[0-9]+ (\||POST|GET|PATCH|PUT|DELETE)" $P | grep -v "Hook ran successfully" | grep -viE "Invalid login credentials|auth/v1/token|Email link is invalid or has expired|One-time token not found|^\s+[0-9]+ \| duration: " | wc -l)
z=$(grep -m1 "^42501:" $P | awk '{print $2}')
cl=$(grep -m1 "^cloches" $P | cut -c1-60)
echo "$(date -u +%T)Z $tag +5 : erreurs hors hooks=$e ; 42501=$z ; $cl" >> $O
echo "FIN $tag" >> $O
cat $O
