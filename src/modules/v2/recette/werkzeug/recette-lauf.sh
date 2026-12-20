#!/bin/bash
# V2-RECETTE — joue chaque fichier de test du banc, UN À LA FOIS (--maxWorkers=1), en TZ=UTC puis TZ=Europe/Berlin,
# et garde le JSON de vitest pour le rapport (recette-bericht.mjs). Usage, depuis la racine du dépôt :
#   bash src/modules/v2/recette/werkzeug/recette-lauf.sh <dossier de sortie ABSOLU> [UTC|Berlin|beide]
# Sortie : <dossier>/<UTC|Berlin>/<fichier>.json et <dossier>/<UTC|Berlin>.txt (« fichier :: Tests … », puis « FINI »).
# Contrôle : grep -E 'failed|:: *$' <dossier>/*.txt   (jamais grep -v passed).
set -u
OUT="$1"; WELCHE="${2:-beide}"
DATEIEN=$(git ls-files 'src/modules/v2/**/*.test.js' 'src/modules/v2/**/*.test.jsx'; node -e 'import("./src/modules/v2/recette/beweise.js").then((m) => console.log(m.ZUSATZ_DATEIEN.join("\n")))')
for paar in "UTC:UTC" "Berlin:Europe/Berlin"; do
  name=${paar%%:*}; tz=${paar#*:}
  [ "$WELCHE" != beide ] && [ "$WELCHE" != "$name" ] && continue
  mkdir -p "$OUT/$name"; : > "$OUT/$name.txt"
  for f in $DATEIEN; do
    j="$OUT/$name/$(echo "$f" | tr '/' '_').json"; rm -f "$j"
    zeile=$(TZ=$tz timeout 1200 npx vitest run "$f" --maxWorkers=1 --reporter=default --reporter=json --outputFile.json="$j" 2>&1 | grep -E '^ +(Test Files|Tests) ' | tail -2 | sed 's/^ *//' | tr '\n' ' ' | sed 's/ *$//')   # LOT 3c : « Test Files … failed » aussi — une suite tombée au chargement ne se lit plus « skipped »
    echo "$f :: $zeile" >> "$OUT/$name.txt"
  done
  echo FINI >> "$OUT/$name.txt"
done
