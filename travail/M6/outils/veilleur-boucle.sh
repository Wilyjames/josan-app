#!/usr/bin/env bash
# Boucle du veilleur M6 : toutes les 90 s, git pull du bus puis veilleur.mjs (lecture seule).
# Sort (et réveille M6) dès qu'une fenêtre M6.* a un message non acquitté depuis 3 min ou plus.
cd "${BUS_DIR:-/home/user/bus}" || exit 1
export BUS_DIR=$PWD; export COORD=${COORD:-M6}
while true; do
  git pull -q --rebase origin coord/bus-1111 >/dev/null 2>&1
  r=$(node travail/M6/outils/veilleur.mjs 2>&1)
  if [ -n "$r" ]; then date -u; echo "$r"; exit 0; fi
  sleep 90
done
