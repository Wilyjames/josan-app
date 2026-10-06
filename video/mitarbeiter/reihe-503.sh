#!/bin/sh
# Clause 504 : après Start et Heute, tous les autres thèmes, au fil de l'eau :
# pour chaque thème, captures turques du thème, préparation, voix (cache),
# mixage, rendu DE puis TR, relecture et ligne dans LIVRAISONS.txt (rendern2.mjs
# l'écrit après chaque fichier). Le rendu lourd attend la fin d'une suite.
#   sh video/mitarbeiter/reihe-503.sh 03 04 … 15
B=output/video-themen
export JOSAN_BILDER=output/video-mitarbeiter/szenen
export PYTHONIOENCODING=utf-8
export PYTHONPATH='C:\Users\wilfr\AppData\Local\Temp\claude\C--Users-wilfr-josan-app\20692ad0-ec03-44ad-b319-347e941f483f\scratchpad\py;C:\Users\wilfr\josan-app\video\mitarbeiter'
export FFMPEG="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/20692ad0-ec03-44ad-b319-347e941f483f/scratchpad/py/imageio_ffmpeg/binaries/ffmpeg-win-x86_64-v7.1.exe"
KOORD="C:/Users/wilfr/AppData/Local/Temp/claude/C--Users-wilfr-josan-app/c6e9b8b8-429d-451f-8062-a7e44b853f79/scratchpad"
LIEF=output/video-mitarbeiter/LIEFERUNG/503/LIVRAISONS.txt
suite_laeuft() { for s in "$KOORD"/suite-*.start; do [ -f "$s" ] || continue; [ -f "${s%.start}.exit" ] || return 0; done; return 1; }
WT=C:/Users/wilfr/AppData/Local/Temp/josan-video
# les scènes allemandes encore dues (reprise après la correction du script)
if [ -n "$JOSAN_DE_NACH" ]; then
  node scripts/handbuch/video-szenen.mjs de "$JOSAN_DE_NACH" 2>&1 | grep -E "^  [!x]|captures dans" || true
fi
for n in "$@"; do
  e=$(ls -d $B/de/$n-*/ 2>/dev/null | head -1); e=$(basename "$e")
  [ -n "$e" ] || { echo "THEMA $n introuvable"; continue; }
  echo "THEMA $e : captures TR"
  node scripts/handbuch/video-szenen.mjs tr "$e" 2>&1 | grep -E "^  [!x]|captures dans" || true
  node video/mitarbeiter/bauen2.mjs $B $JOSAN_BILDER $WT > /dev/null
  python video/mitarbeiter/stimmen.py $B > /dev/null
  for L in de tr; do
    while suite_laeuft; do echo "suite en cours, attente"; sleep 30; done
    python video/mitarbeiter/mischen2.py "$B/$L/$e" > /dev/null || { echo "MIX ÉCHOUÉ $L $e"; continue; }
    node video/mitarbeiter/rendern2.mjs $B $L $e 2>&1 | tail -1
  done
done
echo "# REIHE 503 FINIE $(date +%H:%M)" >> $LIEF
echo "REIHE 503 FINIE"
