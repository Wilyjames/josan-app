#!/bin/bash
# M3.chef-css · 12.11.2026 — BASE D'AUDIT CSS : prod 33 @8ccb1e3112 + fusion LOCALE des têtes déjà livrées
# (jamais poussée) + PATCH-App.jsx de m3/has-invalidation appliqué dans l'arbre (jamais commité).
# Usage : bash scripts/m3-css/audit-base.sh <dossier-worktree>
set -e
W="${1:?dossier}"
TETES="6dfaaf9adb 8af49d0499 9e75e80e2f db0d002a68 bb9e1ef710 5605cc3ba9 8ea60c1142 deb3c00c12 18f7bcfb60 7bbb5a99e1"
git fetch -q origin coord/train-ecrans-5 m3/css-team-1111 m3/css-planung-1111 m3/css-ma-1111 m3/css-divers-2-1111 \
  m3/css-cibles-2-1111 m3/css-cibles-app-1111 m3/css-fuhrpark-kw-1111 m3/has-invalidation-1111 a/chef-uniques-magold-1111 a/garde-navigateur-1111
git worktree add -q --detach "$W" 8ccb1e3112
cd "$W"
for h in $TETES; do git -c user.name=M3 -c user.email=m3@bus merge -q --no-edit "$h" >/dev/null || { echo "CONFLIT $h"; git merge --abort; exit 1; }; done
git apply PATCH-App.jsx-has-invalidation.diff
# 12.11 · FEU VERT A …dtsn : la GARDE navigateur @6dfaaf9adb doit être dans l'arbre (fusion locale, jamais poussée)
git merge-base --is-ancestor 6dfaaf9adb HEAD && echo "GARDE-OK (6dfaaf9adb ancêtre de $(git rev-parse --short=10 HEAD))" || { echo "GARDE ABSENTE : arrêt"; exit 1; }
echo "base d'audit prête : $(git rev-parse --short=10 HEAD) + PATCH-App.jsx (arbre) ; App.jsx $(wc -l < src/legacy/App.jsx) l."
