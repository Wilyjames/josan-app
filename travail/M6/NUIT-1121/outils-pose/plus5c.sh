#!/usr/bin/env bash
# +5 avec cloches : plus5c.sh <heure-cible-UTC ISO> <sortie>
S=/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad
w=$(( $(date -u -d "$1" +%s) - $(date -u +%s) )); [ $w -lt 0 ] && w=0
bash $S/plus5.sh $w > $2 2>&1
cd /home/user/wt-pose; echo "cloches $(date -u +%T): $(node scripts/v10/balayage/sql-mondes.mjs production "begin transaction read only; select count(*) filter (where created_at > now()-interval '10 minutes') c10, count(*) filter (where created_at > now()-interval '30 minutes') c30 from public.notifications; rollback;" | tr -d '\n ')" >> $2
node /home/user/bus/outils/m4/err24.mjs production 1 2>&1 | grep -E "^\s+[0-9]+ \|" >> $2
