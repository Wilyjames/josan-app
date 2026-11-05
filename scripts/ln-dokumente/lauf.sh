#!/bin/bash
# LN-Dokumente -> dokumente.json pour scripts/ln-parameter-abgleich.mjs
# Usage : scripts/ln-dokumente/lauf.sh <dossier-zips-ou-fichiers> <dossier-travail-HORS-DÉPÔT>
# Le dossier de travail reçoit des DONNÉES PERSONNELLES : scratchpad uniquement, à supprimer après usage.
set -euo pipefail
EIN=$(realpath "$1"); W=$(realpath -m "$2"); H=$(cd "$(dirname "$0")" && pwd); REPO=$(cd "$H/../.." && pwd)
case "$W" in "$REPO"*) echo "REFUS : le dossier de travail est dans le dépôt" >&2; exit 2;; esac
mkdir -p "$W/eingang" "$W/konv" "$W/out"
cp -r "$EIN"/. "$W/eingang/"
# zips (y compris imbriqués) dépliés sur place
while z=$(find "$W/eingang" -name '*.zip' -print -quit) && [ -n "$z" ]; do unzip -oq "$z" -d "${z%.zip}" && rm "$z"; done
python3 -I "$H/konvertieren.py" "$W/eingang" "$W/konv"
python3 -I "$H/extract.py" "$W/eingang" "$W/konv" "$W/nachweise.json"
TZ=Europe/Berlin node "$H/rejeu.mjs" "$REPO" "$W/nachweise.json" "$W/out" --modus apres
python3 -I "$H/dokumente.py" "$W/out/rejeu-apres.json" "$W/nachweise.json" "$W/dokumente.json"
echo "OK : $W/dokumente.json  (+ écarts : $W/out/ecarts-apres.csv)"
