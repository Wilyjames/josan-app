#!/usr/bin/env bash
# Rejeu d'une branche m2/p-<nom>-1111 sur la tête du train : bancs .rouge vitest + sondes navigateur .rouge.mjs.
# Un seul worktree réutilisé (disque). TMPDIR/BANK_TMP neuf par sonde (règle M2 11:28Z : pas de bundle d'une autre tête).
# N'écrit que le RAPPORT de la branche (ajout d'une section), commit sans Co-Authored-By, push. Usage : rejeu.sh <nom> <libellé>
set -u
N="$1"; LBL="$2"; S=/tmp/claude-0/-home-user-josan-app/2fdf25a7-e172-53c0-b1bb-0b93f8cfefb2/scratchpad
B="m2/p-$N-1111"; W="$S/wt-rejeu"; R=/home/user/josan-app
cd "$R" && git fetch -q origin "$B" coord/train-ecrans-5 || exit 2
T=$(git rev-parse --short=10 origin/coord/train-ecrans-5)
if [ ! -d "$W" ]; then git worktree add -q --detach "$W" "origin/$B" || exit 2; ln -s "$R/node_modules" "$W/node_modules"; fi
cd "$W" && git reset -q --hard && git clean -qfd -e node_modules && git checkout -q -B "$B" "origin/$B" || exit 2
git -c user.name="M2.chef-profils" -c user.email="m2-chef-profils@josan.local" merge --no-edit -q origin/coord/train-ecrans-5 || { echo "$N CONFLIT"; git merge --abort; exit 3; }
[ -n "${SCHALTER_AN:-}" ] && { python3 -I /tmp/claude-0/-home-user-josan-app/2fdf25a7-e172-53c0-b1bb-0b93f8cfefb2/scratchpad/schalter-patch.py scripts/r33/boot-bank/welt.mjs || { echo "$N PATCH-SCHALTER-KO"; exit 4; }; LBL="$LBL — interrupteurs EIN au banc : $(echo "$SCHALTER_AN" | tr ',' '\n' | wc -l) clés"; }
OUT=""; NR=0; NV=0; NK=0
for f in $(ls src/__tests__/profils-1111/$N-*.rouge.test.* 2>/dev/null); do
  TD=$(mktemp -d /tmp/bk-XXXX)
  o=$(TMPDIR=$TD BANK_TMP=$TD TZ=UTC timeout 300 npx vitest run "$f" 2>&1); c=$?; rm -rf "${TD:?}"
  t=$(echo "$o" | grep -E "^ +Tests " | head -1 | sed 's/  */ /g'); e=$(echo "$o" | grep -ciE "Failed to (resolve|load)|SyntaxError|Cannot find module")
  if [ $c -eq 0 ]; then NV=$((NV+1)); v="VERT (faute prouvée corrigée)"; else NR=$((NR+1)); v="rouge"; fi
  [ "$e" -gt 0 ] && v="$v — ATTENTION erreur d'import ($e)"
  OUT="$OUT- \`$(basename $f)\` (vitest) : code $c, $v ;$t\n"
done
for f in $(ls scripts/profils-1111/$N-*.rouge.mjs 2>/dev/null); do
  TD=$(mktemp -d /tmp/bk-XXXX)
  XE=""; case "$f" in *lohn-c-*) VITE_SUPABASE_URL_STAGING=https://bank.supabase.co VITE_SUPABASE_KEY_STAGING=sb_publishable_bank VITE_MA_SCHLANK=aus TMPDIR=$TD npx vite build --outDir $TD/dist >/dev/null 2>&1; XE="LOHN_C_DIST=$TD/dist";; esac
  o=$(env $XE TMPDIR=$TD BANK_TMP=$TD TZ=UTC timeout 900 node "$f" 2>&1); c=$?; rm -rf "${TD:?}"
  j=$(echo "$o" | grep -E '^\{' | tail -1 | cut -c1-220)
  case $c in 0) NV=$((NV+1)); v="VERT (faute prouvée corrigée)";; 1|3|4|5) NR=$((NR+1)); v="rouge (code $c : au moins un rouge)";; *) NK=$((NK+1)); v="BANC CASSÉ (code $c) : $(echo "$o" | grep -iE 'KAPUTT|CASSÉ|Error' | grep -v INEFFECTIVE_DYNAMIC | head -1 | cut -c1-160)";; esac
  OUT="$OUT- \`$(basename $f)\` (navigateur, BANK_TMP neuf) : code $c, $v ; $j\n"
done
[ -z "$OUT" ] && OUT="- aucun banc .rouge (vitest ni navigateur) sur cette branche\n"
F=RAPPORT-m2-p-$N-1111.md
printf "\n## Rejeu au %s (@%s) — par le chef M2.chef-profils, %s\n\`git merge origin/coord/train-ecrans-5\` (jamais rebase), TZ=UTC, TMPDIR/BANK_TMP neuf par banc. Rouges : %s, verts : %s, bancs cassés : %s.\n%b" "$LBL" "$T" "$(date -u +%H:%MZ)" "$NR" "$NV" "$NK" "$OUT" >> "$F"
git checkout -q -- scripts/r33/boot-bank/welt.mjs 2>/dev/null; git add "$F" && git -c user.name="M2.chef-profils" -c user.email="m2-chef-profils@josan.local" commit -qm "$N : rejeu au $LBL (@$T) par le chef — $NR rouges, $NV verts, $NK cassés" && git push -q origin "$B"
echo "$N | @$(git rev-parse --short=10 HEAD) | rouges $NR | verts $NV | cassés $NK"; echo -e "$OUT" | grep -iE "VERT|ATTENTION|CASSÉ" | sed "s/^/   $N /"
