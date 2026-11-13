#!/bin/bash
# résout les conflits de fichiers générés par leurs instruments ; rend 1 si un autre conflit reste
U="env -u VITE_SUPABASE_URL -u VITE_SUPABASE_ANON_KEY"
note=""
for f in $(git diff --name-only --diff-filter=U); do
  case $f in
    supabase/baseline/manifest-abweichungen.json) python3 -I scripts/t35-outils/manifest-union.py | tail -1 >&2; note="$note manifeste (manifest-union.py) ;";;
    docs/AUTOPILOT/V10/WORTLAUT-ABDECKUNG.md) git checkout --ours $f; note="$note WORTLAUT-ABDECKUNG ;"; W=1;;
    docs/AUTOPILOT/VT2609/LAUF-4/ANKER-APP-A-POSER.md) git checkout --ours $f; note="$note ANKER-APP-A-POSER ;"; A=1;;
    docs/AUTOPILOT/VT2609/LAUF-4/LIENS-LAUF-4.json) git checkout --ours $f; note="$note LIENS-LAUF-4 ;"; L=1;;
    src/lib/echtzeitKarte.js) git checkout --ours $f; note="$note echtzeitKarte ;"; E=1;;
    docs/AUTOPILOT/VT2609/LAUF-4/LIENS-PLAN.json) git checkout --ours $f; note="$note LIENS-PLAN ;"; P=1;;
    docs/schalter/ETAT-CIBLE.json) python3 -I ~/runs/etat-union.py >&2; note="$note ETAT-CIBLE (union, etat-union.py) ;";;
    *) echo "AUTRE $f" >&2; exit 1;;
  esac
done
[ -n "$W" ] && $U node scripts/v10/loi/wortlaut-abdeckung.mjs >/dev/null 2>&1
[ -n "$E" ] && $U node scripts/echtzeit-karte.mjs >/dev/null 2>&1
[ -n "$L" ] && $U node scripts/v10/lauf4/liens.mjs >/dev/null 2>&1
[ -n "$P" ] && $U node scripts/v10/lauf4/liens.mjs --plan >/dev/null 2>&1
[ -n "$A" ] && $U node scripts/v10/lauf4/leser-anker-poser.mjs >/dev/null 2>&1
git add -A docs src/lib/echtzeitKarte.js supabase/baseline/manifest-abweichungen.json
[ -z "$(git diff --name-only --diff-filter=U)" ] || exit 1
echo "$note"
