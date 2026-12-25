#!/bin/bash
# Le chemin complet Ticket rogné → contrôle « schon in Lexoffice » → la personne clique, dans l'app montée. Lexoffice est simulé (lexsim.mjs), aucune clé, aucun envoi.
#  scripts/lexoffice-weg-1224/weg.sh <dossier du build> <CLES-PROD.tsv> <dossier des images> [port]
set -u; D=$(cd "$(dirname "$0")" && pwd); PORT=${4:-4871}; mkdir -p "$3"; B=$(cd "$3" && pwd)
node "$D/offen.mjs" --arbre "$D/../.." --dist "$1" --karte "$2" --port "$PORT" > "$B/server.log" 2>&1 & SRV=$!; trap 'kill -9 $SRV 2>/dev/null' EXIT
for _ in $(seq 1 90); do curl -s --noproxy '*' -o /dev/null -d 'log(1)' "http://127.0.0.1:$PORT/" && break; sleep 2; done
for s in 0-welt 1-klick 1b-zuschnitt 2-fehler 3-wiederholung 4-wieder-bereit; do
  echo "== $s"; { echo "const BILDER='$B/',ANZ=15,ROLLE='kraftstoff',BR=1440,DUNKEL=false,TAG='k-1440';"; cat "$D/hilfe.js" "$D/$s.js"; } | curl -s --noproxy '*' --max-time 280 --data-binary @- "http://127.0.0.1:$PORT/"
done
