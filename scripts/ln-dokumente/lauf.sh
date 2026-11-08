#!/bin/bash
# LN-Dokumente -> dokumente.json pour scripts/ln-parameter-abgleich.mjs
# Usage : scripts/ln-dokumente/lauf.sh <dossier-zips-ou-fichiers> <dossier-travail-HORS-DÉPÔT>
# Le dossier de travail reçoit des DONNÉES PERSONNELLES : scratchpad uniquement, à supprimer après usage.
# Étapes : eingang.py (copie, zips imbriqués dépliés, doublons sha256 retirés) · konvertieren.py (.xls -> .xlsx)
#  · extract.py (feuilles -> nachweise.json + nachweise-rest.json) · datev.mjs (PDF DATEV -> datev.json)
#  · rejeu.mjs · dokumente.py (-> dokumente.json) · personen.mjs (comptes seulement)
set -euo pipefail
EIN=$(realpath "$1"); W=$(realpath -m "$2"); H=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$H/../.." && pwd)
case "$W" in "$REPO"*) echo "REFUS : le dossier de travail est dans le dépôt" >&2; exit 2;; esac
rm -rf "$W/eingang"; mkdir -p "$W/konv" "$W/out"
python3 -I "$H/eingang.py" "$EIN" "$W/eingang"
python3 -I "$H/konvertieren.py" "$W/eingang" "$W/konv"
python3 -I "$H/extract.py" "$W/eingang" "$W/konv" "$W/nachweise.json"
node "$H/datev.mjs" "$W/eingang" "$W/datev.json"
TZ=Europe/Berlin node "$H/rejeu.mjs" "$REPO" "$W/nachweise.json" "$W/out" --modus apres
python3 -I "$H/dokumente.py" "$W/out/rejeu-apres.json" "$W/nachweise.json" "$W/dokumente.json" "$W/datev.json"
node "$H/personen.mjs" "$W/dokumente.json"
echo "OK : $W/dokumente.json  (+ écarts : $W/out/ecarts-apres.csv)"
