#!/bin/bash
cd /tmp/claude-0/-home-user-josan-app/ee838ee0-4d45-58a1-ab28-0aecce12f569/scratchpad/wm
f=supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql
id=$1; e=$2
cp $f ../mutsql.bak
perl -0pi -e "$e" $f
if cmp -s $f ../mutsql.bak; then echo "$id NON-APPLIQUÉ"; exit; fi
r=$(TZ=Europe/Berlin npx vitest run src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js src/modules/einsatzsteuerung/__tests__/zz-relecture-rpc-pglite.test.js 2>&1 | grep -E "^ +Tests ")
cp ../mutsql.bak $f
echo "$id | $r"
