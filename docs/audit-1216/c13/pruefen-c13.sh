#!/usr/bin/env bash
# C13 (17.12) — preuve de lecture intégrale des audits 1–4 sur le registre C13 (C10 + les 81 fichiers restants de l'audit 2).
# Usage : bash docs/audit-1216/c13/pruefen-c13.sh [1 2 3 4]
# Exclusions (jamais ouvertes ou prouvées autrement, voir docs/plan-1217/C10.md et C13.md) :
#   · paie : lohn*, woche.js, vertretungQuelle.js, AbwesenheitenView.jsx, src/modules/lohn/** — exclues (paie), jamais ouvertes ;
#   · src/modules/planspiel1215/host/planspiel.gen.js — GÉNÉRÉ : preuve par régénération octet pour octet
#     (node scripts/planspiel-1215/app-bauen.mjs <tmp> puis cmp), générateur lu en entier.
set -u
cd "$(git rev-parse --show-toplevel)"
REG=docs/audit-1216/c13/registre-lecture-c13.json
EXCL='(^|/)(lohn[^/]*|woche\.js|vertretungQuelle\.js|AbwesenheitenView\.jsx)$|^src/modules/lohn/|^src/modules/planspiel1215/host/planspiel\.gen\.js$'
for a in ${@:-1 2 3 4}; do
  echo "=== AUDIT $a ($(date -u +%FT%TZ))"
  liste=$(grep -vE '^\s*(#|$)' docs/audit-1216/perimetre-$a.txt | awk '{print $1}' | grep -E '\.(jsx?|mjs|cjs|ts|tsx|sql)$' | while read -r f; do [ -e "$f" ] && echo "$f"; done)
  aus=$(echo "$liste" | grep -E "$EXCL" || true)
  [ -n "$aus" ] && echo "exclus : $(echo "$aus" | tr '\n' ' ')"
  node scripts/lecture/registre-pruefen.mjs "$REG" $(echo "$liste" | grep -vE "$EXCL")
done
