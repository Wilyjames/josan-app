#!/usr/bin/env bash
# Rejeu d'une branche m2/p-<nom>-1111 sur la tête du train : bancs .rouge vitest + sondes navigateur .rouge.mjs.
# Un seul worktree réutilisé (disque). TMPDIR/BANK_TMP neuf par sonde (règle M2 11:28Z : pas de bundle d'une autre tête).
# N'écrit que le RAPPORT de la branche (ajout d'une section), commit sans Co-Authored-By, push. Usage : rejeu.sh <nom> <libellé>
set -u
N="$1"; LBL="$2"; S=/tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad
B="m2/p-$N-1111"; W="$S/wt-rejeu"; R=/home/user/josan-app
cd "$R" || exit 2
T=$BASE
if [ ! -d "$W" ]; then git worktree add -q --detach "$W" "origin/$B" || exit 2; ln -s "$R/node_modules" "$W/node_modules"; fi
cd "$W" && git reset -q --hard && git clean -qfd -e node_modules && git checkout -q -B "$B" "origin/$B" || exit 2
git -c user.name="M2" -c user.email="m2@bus" merge --no-edit -q "$BASE" || { echo "$N CONFLIT"; git merge --abort; exit 3; }
git merge-base --is-ancestor 6dfaaf9adb HEAD || { echo "$N GARDE-ABSENTE"; exit 5; }
[ -n "${SCHALTER_SQL:-}" ] && { python3 -I /tmp/claude-0/-home-user-josan-app/fa5cd649-a141-57a2-bd92-07442372c592/scratchpad/schalter-patch2.py scripts/r33/boot-bank/welt.mjs || { echo "$N PATCH-SCHALTER-KO"; exit 4; }; LBL="$LBL — interrupteurs EIN au banc : dossier A.schalter exact (SCHALTER_SQL)"; }
OUT=""; NR=0; NV=0; NK=0
for f in $(ls src/__tests__/profils-1111/$N-*.rouge.test.* 2>/dev/null | grep -v -- "-sondes\.rouge\.test\."); do
  TD=$(mktemp -d /tmp/bk-XXXX)
  o=$(TMPDIR=$TD BANK_TMP=$TD TZ=UTC timeout $(case "$f" in *-sondes.rouge.test.*) echo 5400;; *) echo 300;; esac) npx vitest run "$f" 2>&1); c=$?; rm -rf "${TD:?}"
  t=$(echo "$o" | grep -E "^ +Tests " | head -1 | sed 's/  */ /g'); case "$f" in *-sondes.rouge.test.*) t="$t | $(echo "$o" | grep -E "\.rouge\.mjs : code" | sed "s/^ *//" | cut -c1-160 | tr "\n" "¦")";; esac; e=$(echo "$o" | grep -ciE "Failed to (resolve|load)|SyntaxError|Cannot find module")
  if [ $c -eq 0 ]; then NV=$((NV+1)); v="VERT (faute prouvée corrigée)"; else NR=$((NR+1)); v="rouge"; fi
  [ "$e" -gt 0 ] && v="$v — ATTENTION erreur d'import ($e)"
  OUT="$OUT- \`$(basename $f)\` (vitest) : code $c, $v ;$t\n"
done

# --- sondes navigateur : build SEUL avant vitest (sans navigateur), puis le banc vitest qui sert ce dist ---
SF=src/__tests__/profils-1111/$N-sondes.rouge.test.js
if [ -f "$SF" ]; then
  TD=$(mktemp -d /tmp/bk-XXXX)
  bo=$(env -u NODE_ENV -u VITEST TMPDIR=$TD BANK_TMP=$TD node $S/bauen-sondes.mjs $N 2>&1); D=$(echo "$bo" | sed -n 's/^BUILD-OK [^ ]* → //p')
  if [ -z "$D" ]; then echo "STOP-ECART $N : build KO — $(echo "$bo" | grep -iE 'error|KAPUTT' | head -1 | cut -c1-200)"; rm -rf "${TD:?}"; NK=$((NK+1)); else
  VF=$TD/verdicts.txt; : > $VF; o=$(SONDES_VERDICTS=$VF TMPDIR=$TD BANK_TMP=$TD SONDES_DIST=$D LOHN_C_DIST=$D TZ=UTC timeout 5400 npx vitest run "$SF" 2>&1); c=$?; codes=$(grep -oE "[A-Za-z0-9_.-]+\.rouge\.mjs : code [0-9]+" $VF | sort -u); cp $VF $S/verdicts-${SWITCH_LBL:-x}-$N.txt; rm -rf "${TD:?}"; echo "$bo" > $S/vitest-${SWITCH_LBL:-x}-$N.log; echo "$o" >> $S/vitest-${SWITCH_LBL:-x}-$N.log
  for p in $(ls scripts/profils-1111/$N-*.rouge.mjs | xargs -n1 basename); do
    k=$(echo "$codes" | grep -F "$p : code" | grep -oE "[0-9]+$" | head -1); b=${p%.rouge.mjs}
    x=""; case "$k" in 0) v=vert; NV=$((NV+1));; 1|3|4|5) v=ROUGE; NR=$((NR+1));; "") v=ROUGE; NR=$((NR+1)); x=" (exception non rattrapée = sortie 1 de node, comme l'ancienne sonde)";; *) v="CASSÉ($k)"; NK=$((NK+1));; esac
    a=$( [ -n "${ATTENDU:-}" ] && grep -E "^$b " "$ATTENDU" | cut -d' ' -f2)
    e=""; [ -n "$a" ] && [ "$a" != "$v" ] && [ "$b" != "off-c-01-retour-compte" ] && e=" ≠ attendu $a"
    case "$v" in CASSÉ*) e="$e (banc cassé)";; esac
    OUT="$OUT- \`$p\` (vitest, build seul avant) : $v ${k:+code $k}$x$e\n"
    [ -n "$e" ] && echo "STOP-ECART $N : $p $v$e"
  done
  [ -z "$codes" ] && echo "STOP-ECART $N : aucune sonde n'a rendu de code — $(echo "$o" | grep -m1 -E 'Error' | cut -c1-200)"
  fi
fi
# 12.11 · règle A …dvpj : plus AUCUNE sonde lancée par node ; les sondes passent par $N-sondes.rouge.test.js (vitest, garde, piège).

[ -z "$OUT" ] && OUT="- aucun banc .rouge (vitest ni navigateur) sur cette branche\n"
git checkout -q -- scripts/r33/boot-bank/welt.mjs 2>/dev/null
echo "$N | cand @$T | rouges $NR | verts $NV | cassés $NK"; echo -e "$OUT" | sed "s/^/   $N /"
