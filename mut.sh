#!/bin/bash
# usage: mut.sh id file perl-expr
id=$1; f=$2; e=$3
cp $f ../mut.bak
perl -0pi -e "$e" $f
if cmp -s $f ../mut.bak; then echo "$id NON-APPLIQUÉ"; cp ../mut.bak $f; exit; fi
r=$(TZ=Europe/Berlin npx vitest run src/modules/einsatzsteuerung/__tests__/hotfix-0611-schicht-sichtbarkeit.test.js src/modules/einsatzsteuerung/__tests__/plan-senden-nur-neue.test.js src/modules/einsatzsteuerung/__tests__/plan-senden-urgence-kw44.test.js src/__tests__/hotfix-0311-ma-woche.test.jsx 2>&1 | grep -E "^ +Tests ")
cp ../mut.bak $f
echo "$id | $r"
