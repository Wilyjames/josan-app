#!/bin/sh
# Wilfrid, 08.10 : une vidéo par thème, l'allemande puis la turque, livrées tout
# de suite, avant de passer au thème suivant. Pour chaque thème : captures (de,
# tr), préparation, voix, mixage, rendu, relecture du fichier, livraison.
#   sh video/mitarbeiter/themen-reihe.sh 02 03 … 15
B=output/video-themen
export JOSAN_BILDER=output/video-mitarbeiter/szenen
KOORD="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad"
suite_laeuft() { for s in "$KOORD"/suite-*.start; do [ -f "$s" ] || continue; [ -f "${s%.start}.exit" ] || return 0; done; return 1; }
for n in "$@"; do
  e=$(ls -d $B/de/$n-*/ 2>/dev/null | head -1); e=$(basename "$e")
  [ -n "$e" ] || { echo "THEMA $n introuvable"; continue; }
  echo "THEMA $e : captures"
  node scripts/handbuch/video-szenen.mjs de,tr "$e" 2>&1 | grep -E "^  [!x] |à revoir" || true
  node video/mitarbeiter/bauen2.mjs $B $JOSAN_BILDER C:/Users/wilfr/AppData/Local/Temp/josan-video > /dev/null
  python video/mitarbeiter/stimmen.py $B > /dev/null
  for L in de tr; do
    while suite_laeuft; do sleep 20; done
    python video/mitarbeiter/mischen2.py "$B/$L/$e" > /dev/null
    node video/mitarbeiter/rendern2.mjs $B $L $e > /dev/null
    f=$(ls -t "$B/LIEFERUNG/$L"/Josan-*-$n-*.mp4 | head -1)
    if [ -n "$("$FFMPEG" -v error -i "$f" -f null - 2>&1 | head -1)" ]; then echo "ABÎMÉ $f, second rendu"; node video/mitarbeiter/rendern2.mjs $B $L $e > /dev/null; fi
    echo "LIVRÉ $f"
  done
done
echo "REIHE FINIE"
