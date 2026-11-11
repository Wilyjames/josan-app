#!/usr/bin/env bash
# dependances.sh <dossier-travail> : qui DEPEND de qui dans la file du 32.
# Un wagon B depend du wagon A si un fichier que B ajoute ou modifie IMPORTE
# un fichier que A AJOUTE. C'est le piege de rev-ma-design (il importait
# ln/maDigital.js, ajoute par rev-ln : rev-ln sorti, rev-ma-design casse au build).
# Deux wagons peuvent n'avoir AUCUN fichier commun et se tenir quand meme.
cd /home/user/josan-app
BASE=fddbebab1e
W="r28:37d6294bc6 c-antraege2:c2f5b6f124 rev-rechte:ca7709ef22 s-realtime:0f0abbcc77
u-app2:4f40f5414e s-komm:32b85295b7 s-index:c73efe93d0 rev-notifications:81237a0a5d
rev-todo:25e755ef63 rev-verlauf:2af3435417 rev-ln:26d9fa1e88 lot-d:ae368f2b0b
l-woche:c57aaf068d rev-fuhrpark:24cf919747 lot-h:e6b35ddcbc rev-ma-design:7a09d56683"
D="$1/dep"; rm -rf "${D:?}"; mkdir -p "$D"
# 1) index : base de nom -> wagon qui AJOUTE le fichier
: > "$D/ajouts.txt"
for w in $W; do
  n=${w%%:*}; h=${w##*:}; mb=$(git merge-base "$BASE" "$h") || continue
  git diff --name-only --diff-filter=A "$mb" "$h" -- 'src/*.js' 'src/*.jsx' 'src/*.mjs' 2>/dev/null \
    | while read -r f; do b=$(basename "$f"); b=${b%.*}; printf '%s\t%s\t%s\n' "$b" "$n" "$f"; done >> "$D/ajouts.txt"
done
echo "  fichiers source AJOUTES par un wagon : $(wc -l < "$D/ajouts.txt")"
# 2) pour chaque wagon B, ses fichiers touches ; y chercher les imports de ces bases
echo
echo "=== DEPENDANCES TROUVEES (B a besoin de A) ==="
TROUVE=0
for w in $W; do
  nB=${w%%:*}; hB=${w##*:}; mb=$(git merge-base "$BASE" "$hB") || continue
  FICH=$(git diff --name-only "$mb" "$hB" -- 'src/*.js' 'src/*.jsx' 'src/*.mjs' 2>/dev/null)
  [ -z "$FICH" ] && continue
  while IFS=$'\t' read -r b nA fA; do
    [ "$nA" = "$nB" ] && continue
    for f in $FICH; do
      if git show "$hB:$f" 2>/dev/null | grep -qE "(from|require\()[[:space:]]*[\"'][^\"']*/${b}(\.(js|jsx|mjs))?[\"']"; then
        printf '  %-16s a besoin de %-16s : %s importe %s\n' "$nB" "$nA" "$f" "$fA"; TROUVE=1; break
      fi
    done
  done < "$D/ajouts.txt"
done
[ "$TROUVE" = 0 ] && echo "  aucune"
