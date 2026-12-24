#!/bin/bash
# usage: lot.sh dossier sha "message" ...
set -e
cd "$1" || exit 1; shift
T=$'\n\nCo-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_016ocQJbSMT5bufjLkfxwakB'
G="git -c user.name=COMPTE4 -c user.email=compte4@bus -c gc.auto=0"
while [ $# -gt 1 ]; do
 $G merge --no-ff -q -m "$2$T" $1 >/tmp/m.out 2>&1 || true
 U=$(git diff --name-only --diff-filter=U); echo "== $1 conflits: ${U:-aucun}"
 if [ -n "$U" ]; then
  R=$(echo "$U" | grep -E 'fichenIndex.json|schalterManifest.json' || true); X=$(echo "$U" | grep -vE 'fichenIndex.json|schalterManifest.json' || true)
  if [ -n "$X" ] && echo "$X" | grep -qvE '_komplemente.js|_commitsApp1223.js|pglite-ausschluss-1219.json|garde-pglite-1219-bancs.txt'; then echo STOP; exit 2; fi
  [ -n "$R" ] && { echo "$R" | xargs git checkout -q --ours --; }
  for f in $X; do case $f in *pglite*) git checkout -q --ours -- $f; PG=1;; *) sed -i '/^<<<<<<< \|^=======$\|^>>>>>>> /d' $f; node --check $f;; esac; done
  [ -n "$PG" ] && { node scripts/pglite-ausschluss-1219.mjs --graphe; node scripts/pglite-ausschluss-1219.mjs; }
  echo "$U" | xargs git add --
 else git merge-base --is-ancestor $1 HEAD || { cat /tmp/m.out; exit 3; }; fi
 node scripts/zwilling-fichen-index.mjs >/dev/null; node scripts/echtzeit-karte.mjs >/dev/null; node scripts/messung-schalter-manifest.mjs >/dev/null
 git add -u
 if [ -f "$(git rev-parse --git-path MERGE_HEAD)" ]; then $G commit -q --no-edit
 elif ! git diff --cached --quiet; then git diff --cached --stat | tail -4; $G commit -q -m "Registres engendrés après la réunion$T"; fi
 shift 2
done
git log --oneline -7 | cat; git status --short | head
