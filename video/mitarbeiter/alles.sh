#!/bin/sh
# Rend tout le film d'une langue : mixage, images de chaque épisode, assemblage.
#   sh video/mitarbeiter/alles.sh <build> <lang>     (variables FFMPEG et PYTHONPATH posées)
set -e
B="$1"; L="$2"
for d in "$B/$L"/[0-9][0-9]-*/; do
  e=$(basename "$d")
  python video/mitarbeiter/mischen.py "$B/$L/$e"
  node video/mitarbeiter/rendern.mjs "$B" "$L" "$e"
done
node video/mitarbeiter/zusammenfuegen.mjs "$B" "$L"
