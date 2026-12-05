#!/bin/bash
# ex.sh <nom> <ref> : extrait l'arbre (sans docs lourds) dans /dev/shm/a15/<nom>
set -e
d=/dev/shm/a15/$1; rm -rf "$d"; mkdir -p "$d"
git -C /home/user/josan-app archive "$2" | tar -x -C "$d" --exclude='docs/AUTOPILOT' --exclude='docs/handbuch' --exclude='dist' --exclude='docs/tagesbericht' --exclude='docs/TRAIN6' --exclude='HOTFIX-NAV' --exclude='docs/TEST-ULTIME'
ln -s /home/user/josan-app/node_modules "$d/node_modules"
echo "$1 <- $2 : $(du -sh "$d" | cut -f1)"
