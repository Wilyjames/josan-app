#!/bin/bash
# =============================================================================
# PREUVES 1111 — M2.v18 : rejouer les preuves des parcours 086 à 100.
# Réutilisable tel quel par la fenêtre qui reprend ce poste au train suivant.
# Même esprit que docs/PREUVES-1111/v01-rejouer.sh (origin/m2/v01-1111).
#
# LECTURE SEULE sur toutes les branches : worktrees détachés, aucun commit,
# aucun fichier de l'app touché. Les bancs sont pris TELS QUELS sur les
# branches a/parcours-NNN-1111 (jamais modifiés pour les verdir).
#
#   ./docs/PREUVES-1111/v18-rejouer.sh arbre   <tête>    un passage, les 15 parcours + mes bancs neufs
#   ./docs/PREUVES-1111/v18-rejouer.sh ancetre <tête>    les 52 hashes de correctifs : DANS ou HORS
#   ./docs/PREUVES-1111/v18-rejouer.sh branche <branche> <fichier de banc>...
#
# Exemples :
#   ./docs/PREUVES-1111/v18-rejouer.sh arbre fddbebab1e
#   ./docs/PREUVES-1111/v18-rejouer.sh ancetre fddbebab1e
#   ./docs/PREUVES-1111/v18-rejouer.sh branche a/rev-lib-1111 \
#       src/__tests__/parcours-100-1111/p100-offline-start-loescht-sitzung-nicht.rouge.test.js
# =============================================================================
set -u
DEPOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../.." && pwd)"
TRAVAIL="${SCRATCH:-${TMPDIR:-/tmp}}/v18-rejeu"
PARCOURS="086 087 088 089 090 091 092 093 094 095 096 097 098 099 100"
# Les 52 hashes de correctifs cités par groupe-7.md, REPRISE-PAR-A-1111.md et les rapports.
HASHES="11b5610b5d feb977957b 6b6826077b d57a246b18 80350c8c18 15b755d165 e8d1247263 \
108ccd7360 d868851dc4 f16130df58 b58cf86fc7 13b5d7d3ed 57b0ae46c0 f18b5f769e 9754e51a7 \
b9b46dad1c 8886bbb4b0 97ec70b6a3 d6eca8d63f b4ce052e16 ca80a9bc2a dfebfe9223 5643109239 \
9965a220de d53555c3dc 7f257be113 dedd096b7 d7e0e21db5 9ac12b3fd2 189766bac2 fbc7b9f6bc \
aaef9eff7 24ba542a1 0fc35729b 5f97556c6 0fb26d72c 251f01348d 9ec5f90230 762f61378 \
970706d35 0fe48b43f c15f9ba24 b7a165134c a808de09f1 d724590fe 0ac2191c4f eec8f0b3ae \
2af3435417 ebcdcf446 50c7f2a8f7 885ebf5a6 fbe3ab299"

cd "$DEPOT" || exit 1

# Monte (ou remonte) un worktree détaché sur $1, avec node_modules et les bancs des 15 parcours.
monter() {
  local cible="$1"
  mkdir -p "$TRAVAIL"
  if [ -d "$TRAVAIL/wt/.git" ] || [ -f "$TRAVAIL/wt/.git" ]; then
    ( cd "$TRAVAIL/wt" && git reset -q --hard >/dev/null 2>&1
      for n in $PARCOURS; do rm -rf "src/__tests__/parcours-$n-1111"; done
      git checkout -q --detach "$cible" ) || return 1
  else
    git worktree add --detach "$TRAVAIL/wt" "$cible" >/dev/null 2>&1 || return 1
  fi
  ln -sfn "$DEPOT/node_modules" "$TRAVAIL/wt/node_modules"
  ( cd "$TRAVAIL/wt"
    for n in $PARCOURS; do
      git checkout -q "origin/a/parcours-$n-1111" -- "src/__tests__/parcours-$n-1111/" 2>/dev/null
    done
    mkdir -p src/__tests__/preuves-1111
    cp -f "$DEPOT"/src/__tests__/preuves-1111/*.test.js src/__tests__/preuves-1111/ 2>/dev/null )
}

cas="${1:-}"; shift || true
case "$cas" in
  arbre)
    tete="${1:?donne la tête à juger}"
    monter "$tete" || { echo "worktree impossible sur $tete"; exit 1; }
    dirs=""; for n in $PARCOURS; do dirs="$dirs src/__tests__/parcours-$n-1111"; done
    ( cd "$TRAVAIL/wt"
      echo "# arbre jugé : $(git rev-parse --short HEAD)"
      # shellcheck disable=SC2086
      TZ=Europe/Berlin npx vitest run $dirs src/__tests__/preuves-1111
      echo "CODE NU: $?" )
    ;;
  ancetre)
    tete="${1:?donne la tête}"
    for h in $HASHES; do
      if ! git cat-file -e "$h^{commit}" 2>/dev/null; then echo "$h INCONNU (fetch sa branche)"; continue; fi
      if git merge-base --is-ancestor "$h" "$tete" 2>/dev/null; then echo "$h DANS $tete"; else echo "$h HORS $tete"; fi
    done
    ;;
  branche)
    br="${1:?donne la branche du correctif}"; shift
    [ "$#" -gt 0 ] || { echo "donne au moins un fichier de banc"; exit 1; }
    monter "origin/$br" || { echo "worktree impossible sur origin/$br"; exit 1; }
    ( cd "$TRAVAIL/wt"
      echo "# branche : $br @$(git rev-parse --short HEAD)"
      TZ=Europe/Berlin npx vitest run "$@"
      echo "CODE NU: $?" )
    ;;
  *)
    sed -n '2,24p' "${BASH_SOURCE[0]}"
    exit 2
    ;;
esac
