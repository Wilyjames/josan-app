#!/bin/sh
# Enchaînement convenu avec la coordination le 08.10.
#   sh nach-suite.sh captures   (le serveur josan-video doit tourner sur 5211)
#   sh nach-suite.sh rendu      (après l'arrêt du serveur : allemand, puis turc)
set -e
B=output/video-mitarbeiter
case "$1" in
  captures)
    JOSAN_URL=http://localhost:5211 JOSAN_EINF_OUT=$B/bilder node scripts/handbuch/video-bilder.mjs tr > "$B/bilder-tr.log" 2>&1 || true
    grep -E "manquantes|captures dans|langue" "$B/bilder-tr.log" || true
    JOSAN_BILDER=$B/bilder node video/mitarbeiter/bauen.mjs $B ;;
  rendu)
    sh video/mitarbeiter/mit-ram.sh $B de
    sh video/mitarbeiter/mit-ram.sh $B tr
    echo "$(date +%T) tout fini" ;;
esac
