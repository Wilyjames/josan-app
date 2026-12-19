#!/usr/bin/env bash
# CONTRÔLE COORD2 « rien d'oublié » — à lancer à CHAQUE ronde, depuis un worktree du bus reprise/plan-1217.
# N'ouvre aucun fichier de paie : git seulement (noms de branches, ancêtres, cherry), et les registres du bus.
# Sortie : 1) branches SANS VERDICT ; 2) branches bougées APRÈS leur verdict ; 3) PRÊT annoncés pas encore posés/déployés.
set -u
cd "$(git rev-parse --show-toplevel)"
git fetch -q origin '+refs/heads/*:refs/remotes/origin/*' 2>/dev/null
PROD=$(head -1 docs/plan-1217/PROD-SHA); ESSAI=$(git rev-parse origin/reprise/pose-1218-n-essai)
REG="docs/plan-1217/coord-compte1/LOTS-OUBLIES.md docs/plan-1217/LIVRAISON-COMPLETE.md docs/plan-1217/PRETS.md docs/plan-1217/compte3/VERDICTS-OUBLIES.md docs/plan-1217/compte2/VERDICTS-COORD2.md"
REGTXT=$(cat $REG 2>/dev/null)
sans=0; bouge=0; out=$(mktemp)
git for-each-ref --format='%(refname:short) %(objectname:short=10) %(committerdate:unix)' refs/remotes/origin/ \
 | awk -v d=$(date -u -d 2026-12-12 +%s) '$3>=d' | while read -r ref sha ts; do
  b=${ref#origin/}; b=${b#reprise/}
  case "$b" in plan-1217|HEAD|main|pose-1218-n-essai) continue;; esac
  git merge-base --is-ancestor "$sha" "$PROD" 2>/dev/null && continue
  git merge-base --is-ancestor "$sha" "$ESSAI" 2>/dev/null && continue
  n=$(git cherry "$ESSAI" "$sha" 2>/dev/null | grep -c '^+')
  [ "$n" = 0 ] && continue
  if echo "$REGTXT" | grep -qF "$b"; then
    # verdict présent : le sha courant est-il celui du registre ?
    echo "$REGTXT" | grep -F "$b" | grep -qF "$sha" || echo "BOUGÉE  $b $sha (+$n commits hors essai) — verdict à refaire" >> "$out"
  else
    echo "SANS-VERDICT  $b $sha (+$n commits hors essai)" >> "$out"
  fi
done
echo "== CONTRÔLE COORD2 $(date -u +%FT%H:%MZ) — prod $(git rev-parse --short=10 $PROD) — essai $(git rev-parse --short=10 $ESSAI)"
echo "SANS VERDICT : $(grep -c '^SANS-VERDICT' "$out")   BOUGÉES : $(grep -c '^BOUGÉE' "$out")"
sort "$out"
# PRÊT annoncés aujourd'hui (sha de 10 caractères dans PRETS.md / MESSAGES-C3.md) ni dans la prod ni dans l'essai
echo "== PRÊT en attente (ni prod ni essai)"
grep -hoE '@ ?[0-9a-f]{10}' docs/plan-1217/PRETS.md docs/plan-1217/compte3/MESSAGES-C3.md 2>/dev/null | grep -oE '[0-9a-f]{10}' | sort -u | while read -r s; do
  git cat-file -e "$s^{commit}" 2>/dev/null || continue
  git merge-base --is-ancestor "$s" "$PROD" && continue
  git merge-base --is-ancestor "$s" "$ESSAI" && continue
  echo "ATTENTE $s $(git log -1 --format=%s "$s" | cut -c1-90)"
done
rm -f "$out"
