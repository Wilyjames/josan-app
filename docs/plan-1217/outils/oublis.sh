#!/usr/bin/env bash
# Contrôle « AUCUN LOT OUBLIÉ » — lancé par COORD à chaque sync (15 min).
# Liste toute branche origin/reprise/* poussée depuis DEPUIS dont la pointe n'est
# ni dans la prod (PROD) ni dans l'essai (ESSAI), et qui n'a pas de verdict
# dans LIVRAISON-COMPLETE.md ou POSE-N-LISTE.md (sha court ou nom de branche).
set -u
DEPUIS=${DEPUIS:-2026-12-12}
PROD=${PROD:?sha prod}
ESSAI=${ESSAI:-origin/reprise/pose-1218-n-essai}
D=$(dirname "$0")/..
git fetch -q origin
for b in $(git for-each-ref --sort=-committerdate --format='%(refname:short)|%(committerdate:short)' refs/remotes/origin/ | awk -F'|' -v d="$DEPUIS" '$2>=d{print $1}'); do
  n=${b#origin/}
  case $n in HEAD|reprise/plan-1217|reprise/pose-1218-n-essai|main|master) continue;; esac
  git merge-base --is-ancestor "$b" "$PROD" 2>/dev/null && continue
  git merge-base --is-ancestor "$b" "$ESSAI" 2>/dev/null && continue
  s=$(git rev-parse --short=10 "$b")
  if grep -q -e "$s" -e "$n" "$D/LIVRAISON-COMPLETE.md" "$D/POSE-N-LISTE.md" 2>/dev/null; then st=VERDICT; else st=SANS-VERDICT; fi
  echo "$st $n $s $(git log -1 --format=%cs "$b")"
done
