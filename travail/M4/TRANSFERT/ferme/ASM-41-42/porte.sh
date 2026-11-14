#!/bin/bash
# contrôle à la main d'un RENDU : $1=commit $2=base(candidat)
c=$1; B=$2
anc=$(git merge-base --is-ancestor e0744362ca $c && echo ok || echo NON)
echo "== $c base39:$anc $(git diff --shortstat $B...$c)"
git diff --name-only $B...$c | grep -E 'src/legacy/App.jsx|src/styles.js|src/lib/roles.js|src/lib/backup.js|migrations/|\.sql$|ORAKEL-|WELT-DUMP|echtzeitKarte' | sed 's/^/  JETON\/MIG: /'
git diff $B...$c | grep '^+' | grep -iE 'video|prorata|030100|\bT45\b|kvs:lohnsaetze|claude-(opus|sonnet|haiku|fable)' | grep -v '^+++' | head -3 | sed 's/^/  REFUS? /'
