#!/bin/bash
cd /tmp/claude-0/-home-user-josan-app/2e482198-c2ed-571e-820d-a263254ce8dd/scratchpad/wm
f=supabase/migrations/20261106150600_hotfix_schicht_woche_bestaetigen_nur_gesendet.sql
id=$1; e=$2
cp $f ../mut.bak
perl -CSD -Mutf8 -0pi -e "$e" $f
if cmp -s $f ../mut.bak; then echo "$id NON-APPLIQUÉ"; exit; fi
r=$(TZ=Europe/Berlin npx vitest run src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-relecture-pglite.test.js src/modules/einsatzsteuerung/__tests__/hotfix-0611-rpc-woche-pglite.test.js src/modules/einsatzsteuerung/__tests__/zz-contre-rpc-pglite.test.js 2>&1 | grep -E "^ +Tests ")
cp ../mut.bak $f
echo "$id | $r"
