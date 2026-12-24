#!/bin/bash
# reunir.sh <ref> : réunit <ref> ; liste de vertretung en union, listes PGlite régénérées ; s'arrête sur tout autre conflit
S=/tmp/claude-0/s/164626789403/scratchpad; V=src/modules/tagesbericht/__tests__/vertretung-pglite.test.js
git merge --no-commit --no-ff -q $1 2>&1 | grep CONFL
O=$(git diff --name-only --diff-filter=U | grep -vE "vertretung-pglite|garde-pglite-1219-bancs|pglite-ausschluss-1219.json"); [ -n "$O" ] && { echo "CONFLIT : $O"; exit 1; }
for x in docs/c3/garde-pglite-1219-bancs.txt scripts/pglite-ausschluss-1219.json; do git ls-files -u $x | grep -q . && git checkout -q --ours $x; done
L=$(git show $1:$V | awk '{n=gsub(/_[a-z0-9_]*\.sql"/,"&"); if(n>m){m=n;l=$0}} END{print l}' | grep -oE '"[0-9]{14}_[^"]*\.sql"' | tr -d '"')
python3 $S/vl.py $V $L | cut -c1-20; git add -A src docs/c3 scripts supabase
node scripts/pglite-ausschluss-1219.mjs --graphe; node scripts/pglite-ausschluss-1219.mjs; git add docs/c3 scripts/pglite-ausschluss-1219.json
git grep -nE '^(<<<<<<<|>>>>>>>) ' -- $V && exit 1; git commit -q --no-edit && git log -1 --format=%H
