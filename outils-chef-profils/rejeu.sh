#!/usr/bin/env bash
# Rejeu des bancs .rouge vitest d'une branche m2/p-<nom>-1111 sur la tête du train. Usage : rejeu.sh <nom> <train-label>
# N'écrit que le RAPPORT de la branche (ajout d'une section), commit sans Co-Authored-By, push.
set -u
N="$1"; LBL="$2"; S=/tmp/claude-0/-home-user-josan-app/2fdf25a7-e172-53c0-b1bb-0b93f8cfefb2/scratchpad
B="m2/p-$N-1111"; W="$S/wt-$N"; R=/home/user/josan-app
cd "$R" && git fetch -q origin "$B" coord/train-ecrans-5 || exit 2
T=$(git rev-parse --short=10 origin/coord/train-ecrans-5)
if [ ! -d "$W" ]; then git worktree add -q -B "$B" "$W" "origin/$B" || exit 2; ln -s "$R/node_modules" "$W/node_modules"; fi
cd "$W" && git checkout -q "$B" && git merge -q --ff-only "origin/$B" 2>/dev/null
git -c user.name="M2.chef-profils" -c user.email="m2-chef-profils@josan.local" merge --no-edit -q origin/coord/train-ecrans-5 || { echo "$N CONFLIT"; git merge --abort; exit 3; }
OUT=""; NR=0; NV=0
for f in $(ls src/__tests__/profils-1111/$N-*.rouge.test.* 2>/dev/null); do
  o=$(TZ=UTC timeout 300 npx vitest run "$f" 2>&1); c=$?
  t=$(echo "$o" | grep -E "^ +Tests " | head -1 | sed 's/  */ /g'); e=$(echo "$o" | grep -ciE "Failed to (resolve|load)|SyntaxError|Cannot find module")
  if [ $c -eq 0 ]; then NV=$((NV+1)); v="VERT (faute prouvée corrigée)"; else NR=$((NR+1)); v="rouge"; fi
  [ "$e" -gt 0 ] && v="$v — ATTENTION erreur d'import ($e)"
  OUT="$OUT- \`$(basename $f)\` : code $c, $v ;$t\n"
done
[ -z "$OUT" ] && OUT="- aucun banc vitest .rouge sur cette branche (sondes navigateur seulement : non rejouées par le chef)\n"
F=$(ls RAPPORT-m2-p-$N-1111.md 2>/dev/null || echo RAPPORT-m2-p-$N-1111.md)
printf "\n## Rejeu au %s (prod @%s) — par le chef M2.chef-profils, %s\nFenêtre archivée ; \`git merge origin/coord/train-ecrans-5\` (jamais rebase), TZ=UTC. Rouges : %s, verts : %s.\n%b" "$LBL" "$T" "$(date -u +%H:%MZ)" "$NR" "$NV" "$OUT" >> "$F"
git add "$F" && git -c user.name="M2.chef-profils" -c user.email="m2-chef-profils@josan.local" commit -qm "$N : rejeu au $LBL (@$T) par le chef — $NR rouges, $NV verts" && git push -q origin "$B"
echo "$N | @$(git rev-parse --short=10 HEAD) | rouges $NR | verts $NV"; echo -e "$OUT" | grep -i "VERT\|ATTENTION" | sed "s/^/   $N /"
