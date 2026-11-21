#!/usr/bin/env bash
# CONTRÔLE DU PLAN DE M6 (travail/M6/NUIT-1121/FILE.md) — ordre du propriétaire, 21.11 ~06:35Z :
# « F3, M3, M6 ont le même degré de responsabilité ; F3 contrôle le travail de M6, que son plan soit toujours
#   actualisé et qu'il n'ait rien oublié. » Lecture seule. Se lance depuis un clone de josan-app.
#   bash controle-file-m6.sh <commit servi par la prod> [chemin de FILE.md]
# Trois écarts, chacun compté :
#   ABSENTE  : une branche m8/nuit-* hors prod que FILE.md ne nomme pas du tout ;
#   PÉRIMÉE  : FILE.md nomme la branche mais pas sa tête actuelle (10 premiers caractères) ;
#   FAUX-PROD: FILE.md écrit « EN PROD » sur une ligne dont la tête citée n'est pas contenue dans le commit servi.
set -u
PROD="${1:?commit de la prod manquant}"; FILE="${2:-/home/user/bus/travail/M6/NUIT-1121/FILE.md}"
[ -f "$FILE" ] || { echo "FILE.md introuvable : $FILE"; exit 1; }
git fetch -q origin '+refs/heads/m8/nuit-*:refs/remotes/origin/m8/nuit-*' || { echo "fetch refusé"; exit 1; }
git cat-file -e "$PROD^{commit}" 2>/dev/null || git fetch -q origin "$PROD"; PROD="$(git rev-parse "$PROD^{commit}")"
abs=0; per=0; fp=0; neu=0; A=""; P=""; F=""; N=""; n=0
for r in $(git for-each-ref --format='%(refname:short)' 'refs/remotes/origin/m8/nuit-*' | sort); do
  b="${r#origin/}"; h="$(git rev-parse "$r")"
  git merge-base --is-ancestor "$h" "$PROD" 2>/dev/null && continue
  case "$b" in m8/nuit-hotfix-*) continue;; esac   # têtes d'assemblage : contrôlées par controle-prod-m8.sh
  n=$((n+1))
  grep -qF "${h:0:10}" "$FILE" && continue
  age=$(( $(date +%s) - $(git log -1 --format=%ct "$h") )); if [ "$age" -lt 1800 ]; then neu=$((neu+1)); N="$N\n  NEUVE     $b @${h:0:10} (poussée il y a $((age/60)) min : M6 a 30 min pour l'inscrire)"; continue; fi          # la tête actuelle est citée (sous ce nom ou dans une tête qui la contient)
  if ! grep -qF "$b" "$FILE"; then abs=$((abs+1)); A="$A\n  ABSENTE   $b @${h:0:10}"; continue; fi
  per=$((per+1)); P="$P\n  PÉRIMÉE   $b — tête actuelle ${h:0:10} jamais citée ; la ligne de FILE.md cite : $(grep -F "$b" "$FILE" | grep -oE '@[0-9a-f]{10}' | sort -u | head -4 | tr '\n' ' ')"
done
while IFS= read -r l; do
  for c in $(printf '%s' "$l" | grep -oE '@[0-9a-f]{10}' | tr -d '@' | sort -u); do
    git cat-file -e "$c^{commit}" 2>/dev/null || continue
    git merge-base --is-ancestor "$c" "$PROD" 2>/dev/null || { fp=$((fp+1)); F="$F\n  FAUX-PROD @$c — « $(printf '%s' "$l" | cut -c1-110) »"; }
  done
done < <(grep -E '^\|' "$FILE" | grep -E 'EN PROD' | grep -vE 'clé|carte|read_from|migration' )
echo "CONTRÔLE DU PLAN M6 · FILE.md $(git -C "$(dirname "$FILE")" log -1 --format='%h %cI' -- "$(basename "$FILE")" 2>/dev/null) · prod = ${PROD:0:10} · $(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "branches hors prod (hors têtes hotfix) : $n · ABSENTES de FILE.md : $abs · têtes PÉRIMÉES : $per · lignes EN PROD fausses : $fp · neuves (< 30 min, pas encore un écart) : $neu"
[ -n "$A" ] && printf "$A\n"; [ -n "$P" ] && printf "$P\n"; [ -n "$F" ] && printf "$F\n"; [ -n "$N" ] && printf "$N\n"
[ $((abs+per+fp)) -eq 0 ] && { echo "VERDICT : PLAN À JOUR"; exit 0; }
echo "VERDICT : PLAN À REPRENDRE — $abs absente(s), $per périmée(s), $fp faux « EN PROD »"; exit 1
