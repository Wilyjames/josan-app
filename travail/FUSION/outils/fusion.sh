#!/bin/bash
# usage: fusion.sh <ref> <message>
cd /home/user/josan-app; O=/tmp/claude-0/s/708457667897/scratchpad/outils
git -c user.name=Z1 -c user.email=z1@bus merge --no-ff -q "$1" -m "$2" >/dev/null 2>&1
C=$(git status --short | grep -E '^(UU|AA|DU|UD)' | awk '{print $2}')
[ -z "$C" ] && { git log --oneline -1 | cut -c1-100; exit 0; }
for f in $C; do case $f in
  docs/schalter/ETAT-CIBLE.json) python3 $O/concat.py $f etat ;;
  supabase/baseline/manifest-abweichungen.json) python3 $O/concat.py $f manifest ;;
  src/modules/tagesbericht/__tests__/vertretung-pglite.test.js) python3 $O/union.py $f nach ;;
  src/modules/zwillingRegler/leitstand/fichenIndex.json) node scripts/zwilling-fichen-index.mjs >/dev/null ;;
  src/modules/zwillingRegler/messung/schalterManifest.json) node scripts/messung-schalter-manifest.mjs >/dev/null ;;
  *) echo "CONFLIT NON TRAITÉ: $f"; R=1 ;;
esac; done
[ -n "$R" ] && exit 3
python3 -c "import json;json.load(open('docs/schalter/ETAT-CIBLE.json'));json.load(open('supabase/baseline/manifest-abweichungen.json'))" || exit 4
grep -l '^<<<<<<<\|^>>>>>>>' $C && exit 5
git add -- $C && git -c user.name=Z1 -c user.email=z1@bus commit -q --no-edit && git log --oneline -1 | cut -c1-100
