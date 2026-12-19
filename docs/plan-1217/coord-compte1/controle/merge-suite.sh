#!/usr/bin/env bash
# fusionne les branches données ; résout NACH (union), états (theirs), REGISTRE (theirs), générés (script) ; s'arrête sur tout autre conflit
S=/tmp/claude-0/s/497602629913/scratchpad
for b in "$@"; do
  echo "=== $b"
  if git -c user.name=REPRISE -c user.email=reprise@bus merge -q --no-edit origin/reprise/$b >$S/m.log 2>&1; then git log --oneline -1; continue; fi
  for f in $(git diff --name-only --diff-filter=U); do
    case "$f" in
      src/modules/tagesbericht/__tests__/vertretung-pglite.test.js) node $S/outils/nach-union.mjs "$f" && git add "$f";;
      docs/plan-1217/etat/*|docs/v2-1216/REGISTRE-LIVRAISON.md|docs/ablaeufe-1216/CATALOGUE-RASSEMBLE.md|src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json) git checkout --theirs "$f" && git add "$f";;
    esac
  done
  if ! bash $S/outils/gen-resolve.sh; then echo "STOP sur $b"; git diff --name-only --diff-filter=U; exit 1; fi
done
