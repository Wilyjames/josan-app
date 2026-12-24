#!/bin/bash
# in-eins.sh <ordner> <zweig> <nachricht> : die Text-Quellen eines Ordners als Stand eines Zweigs (Grundlage: basis) ; Bauergebnisse, Daten und kern.js bleiben draußen
S=/tmp/claude-0/s/431028195639/scratchpad; E=$S/sinn/eins; Q=$1; Z=$2; set -e; cd $E
if [ "$Z" = basis ]; then git symbolic-ref HEAD refs/heads/basis; else git checkout -q -f -B $Z basis; fi
find $E -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
tar -C $Q --exclude=./oeff --exclude='./bau*.txt' --exclude='./probe*' --exclude='./daten-*' --exclude=./dat --exclude=./echt --exclude=./kern --exclude='./abnahme/bilder' --exclude='*.webp' --exclude='*.woff2' --exclude='*.png' -cf - . | tar -C $E -xf -
git add -A . ; git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q --allow-empty -m "$3"; git log --oneline -1; [ "$Z" = basis ] || git diff --stat basis | tail -40
