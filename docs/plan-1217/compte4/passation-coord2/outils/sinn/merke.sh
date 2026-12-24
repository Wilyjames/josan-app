#!/bin/bash
# merke.sh <nachricht> : der Stand von bau-eins als Commit auf „haupt“ im kleinen Arbeits-Git (nur Quellen)
S=/tmp/claude-0/s/431028195639/scratchpad; set -e; cd $S/sinn/eins; git checkout -q -f haupt; find . -mindepth 1 -maxdepth 1 ! -name .git -exec rm -rf {} +
tar -C $S/sinn/bau-eins --exclude=./oeff --exclude='./bau*.txt' --exclude='./probe*' --exclude='./daten-*' --exclude=./dat --exclude=./echt --exclude=./kern --exclude='./abnahme/bilder' --exclude='*.webp' --exclude='*.woff2' --exclude='*.png' -cf - . | tar -xf -
git add -A .; git -c user.name=COMPTE2 -c user.email=compte2@bus commit -q --allow-empty -m "$1"; git log --oneline -1; git diff --stat HEAD~1 | tail -1
