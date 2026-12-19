#!/bin/bash
# Lance les NOUVEAUX scripts d'index de C (reprise/c-cles-corrections-1219@50dd612fee, copiés dans $S/c-scripts, hors dépôt)
# sur l'arbre $1. Les deux .gesperrt.json sont posés le temps du lancement dans <arbre>/scripts/ puis retirés.
# Usage : c-index.sh <arbre> [--pruefen]
S=/tmp/claude-0/s/467241824141/scratchpad; W="$1"; shift
cd "$W" || exit 2
for g in zwilling-fichen-index.gesperrt.json messung-schalter-manifest.gesperrt.json; do
  if git ls-files --error-unmatch "scripts/$g" >/dev/null 2>&1; then echo "scripts/$g est suivi dans cet arbre : je le laisse"; else cp "$S/c-scripts/$g" "scripts/$g"; echo "+ scripts/$g (temporaire)"; fi
done
node --import "$S/c-wache/paie-garde.wache.mjs" "$S/c-scripts/zwilling-fichen-index.mjs" "$@"; r1=$?
node --import "$S/c-wache/paie-garde.wache.mjs" "$S/c-scripts/messung-schalter-manifest.mjs" "$@"; r2=$?
for g in zwilling-fichen-index.gesperrt.json messung-schalter-manifest.gesperrt.json; do
  if ! git ls-files --error-unmatch "scripts/$g" >/dev/null 2>&1; then rm -f "scripts/$g"; echo "- scripts/$g retiré"; fi
done
echo "fichen-index rc=$r1 · schalter-manifest rc=$r2"
git status --short scripts/ | head
exit $(( r1 || r2 ))
