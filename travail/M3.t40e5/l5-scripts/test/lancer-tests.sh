#!/bin/bash
# L5 · les tests LOCAUX (mondes inventés, PGlite) — aucune connexion. Usage : bash test/lancer-tests.sh <checkout de l'app>
set -euo pipefail
APP=${1:?checkout de l app}; L=$(cd "$(dirname "$0")/.." && pwd); T=$(mktemp -d); P=$(mktemp -d)
trap 'rm -rf "${T:?}" "${P:?}"' EXIT
node "$L/test/monde-invente.mjs" --app "$APP" --dans "$T"
attendu() { # clé monde mois personnes
  out=$(node "$L/l5-paie-aus-ein.mjs" --cle "$1" --export "$T/$2" --app "$APP" --sortie-privee "$P/x.csv" --monate "$3" 2>&1)
  echo "$out" | grep -q "$3 : $4 personne(s)" && echo "VERT · $1 : $4 personne(s) en $3 (cas qui change ; le témoin ne bouge pas)" || { echo "ROUGE · $1"; echo "$out"; exit 1; }
}
attendu lohn:minijob_baustelle_mindest monde-a.json 2026-11 1
attendu lohn:feiertag_stundengenau monde-a.json 2026-12 1
attendu lohn:urlaub_ohne_vertrag_unbezahlt monde-a.json 2026-11 1
attendu lohn:bestaetigt_ein_richter monde-b.json 2026-11 1
node "$L/l5-paie-aus-ein.mjs" --cle lohn:minijob_baustelle_mindest --export "$T/monde-a.json" --app "$APP" --sortie-privee "$L/interdit.csv" 2>&1 | grep -q "dans un dépôt git" && [ ! -e "$L/interdit.csv" ] && echo "VERT · sortie privée refusée dans un dépôt git"
( cd "$APP" && node "$L/test/pglite-sql.mjs" "$L" "$T/monde-a.json" )
