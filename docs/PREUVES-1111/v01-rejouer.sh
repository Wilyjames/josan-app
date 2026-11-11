#!/usr/bin/env bash
# M2.v01 — rejoue les bancs des parcours 001–005 sur l'arbre courant (candidate ou train fondu).
# Les bancs .rouge viennent des branches a/parcours-00N-1111 ; ils sont posés dans l'arbre SANS être commités,
# joués, puis retirés. Usage : bash docs/PREUVES-1111/v01-rejouer.sh <fichier-json-de-sortie>
set -u
OUT="${1:?fichier json de sortie}"
POSES=()
for n in 001 002 003 004 005; do
  for f in $(git ls-tree --name-only "origin/a/parcours-$n-1111" "src/__tests__/parcours-$n-1111/"); do
    if [ ! -e "$f" ]; then mkdir -p "$(dirname "$f")"; git show "origin/a/parcours-$n-1111:$f" > "$f"; POSES+=("$f"); fi
  done
done
npx vitest run src/__tests__/parcours-001-1111 src/__tests__/parcours-002-1111 src/__tests__/parcours-003-1111 \
  src/__tests__/parcours-004-1111 src/__tests__/parcours-005-1111 --maxWorkers=4 --reporter=json --outputFile="$OUT" >/dev/null 2>&1
CODE=$?
for f in "${POSES[@]}"; do rm -f -- "$f"; done
find src/__tests__ -maxdepth 1 -type d -name 'parcours-00[1-5]-1111' -empty -delete
echo "code=$CODE"
exit $CODE
