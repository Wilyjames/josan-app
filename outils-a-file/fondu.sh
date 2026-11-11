#!/usr/bin/env bash
# fondu.sh <tete> <hash...> : dit si chaque hash est deja dans la tete,
# par ancetre OU par patch-id (cherry-pick). is-ancestor seul ne voit pas un cherry-pick.
cd /home/user/josan-app
S="$(dirname "$0")"
B="$1"; shift
CACHE="$S/pid-$(git rev-parse --short=10 "$B").txt"
if [ ! -s "$CACHE" ]; then
  git log --format=%H 2a8b95bc09.."$B" | while read c; do
    printf '%s %s\n' "$(git show "$c" | git patch-id --stable | cut -d' ' -f1)" "$c"
  done > "$CACHE"
fi
for H in "$@"; do
  SH=$(git rev-parse --short=10 "$H" 2>/dev/null) || { echo "$H : INCONNU"; continue; }
  if git merge-base --is-ancestor "$H" "$B" 2>/dev/null; then
    echo "$SH : FONDU (ancetre)"; continue
  fi
  # Un commit de FUSION n'a pas de patch-id utilisable : `git show` en rend un diff
  # combine, souvent vide, et deux merges quelconques tombent sur le meme id degenere
  # (vu le 11.11 : 167ea85e36 et 87f4120497 partagent 2072e50a78...). Pour un merge on
  # juge par l'ARBRE, jamais par patch-id.
  NP=$(( $(git rev-list --parents -n1 "$H" | wc -w) - 1 ))
  if [ "$NP" -gt 1 ]; then
    T=$(git merge-tree --write-tree "$B" "$H" 2>/dev/null)
    if [ $? -ne 0 ]; then
      echo "$SH : pas dedans (merge ; merge-tree en conflit — juge par l'arbre, pas par patch-id)"
    elif [ "$T" = "$(git rev-parse "$B^{tree}")" ]; then
      echo "$SH : DEJA DANS LA TETE (merge ; arbre fusionne identique a celui de la tete)"
    else
      echo "$SH : pas dedans (merge ; l'arbre fusionne differe de celui de la tete)"
    fi
    continue
  fi
  PID=$(git show "$H" | git patch-id --stable | cut -d' ' -f1)
  HIT=$(awk -v p="$PID" '$1==p{print $2; exit}' "$CACHE")
  if [ -n "$HIT" ]; then
    HNP=$(( $(git rev-list --parents -n1 "$HIT" | wc -w) - 1 ))
    if [ "$HNP" -gt 1 ]; then
      echo "$SH : pas dedans (le seul hit patch-id est un MERGE -> id degenere, ignore)"
    else
      echo "$SH : FONDU PAR CHERRY-PICK -> $(git rev-parse --short=10 "$HIT")"
    fi
  else
    echo "$SH : pas dedans"
  fi
done
