#!/usr/bin/env bash
# mesure <nom> <hash> [base]
set -u
cd /home/user/josan-app
NOM="$1"; H="$2"; BASE="${3:-origin/a/train-31-assemblage-1111}"
BASEH=$(git rev-parse --short=10 "$BASE")
HS=$(git rev-parse --short=10 "$H" 2>/dev/null) || { echo "$NOM : hash INCONNU ($H)"; exit 1; }
echo "### $NOM @$HS  (base $BASE @$BASEH)"
# ancetre ?
if git merge-base --is-ancestor "$H" "$BASE"; then echo "deja-dedans: OUI (le wagon est ancetre de la base)"; else echo "deja-dedans: non"; fi
read -r DER DEV < <(git rev-list --left-right --count "$BASE...$H" | awk '{print $1" "$2}')
echo "derriere/devant: $DER/$DEV"
MB=$(git merge-base "$BASE" "$H")
echo "base-de-fusion: $(git rev-parse --short=10 $MB)"
# merge-tree
MT=$(git merge-tree --write-tree "$BASE" "$H" 2>&1); RC=$?
if [ $RC -eq 0 ]; then
  echo "merge-tree: PROPRE"
else
  echo "merge-tree: CONFLITS"
  echo "$MT" | awk 'NF>=4 && ($1=="1" || $1=="2" || $1=="3")' | awk '{print "  stage"$1" "$4}' | sort -u
  echo "$MT" | grep -iE '^(CONFLICT|Auto-merging|warning)' | sort -u | sed 's/^/  /'
fi
# fichiers changes
FICH=$(git diff --name-only "$MB" "$H")
NF=$(echo "$FICH" | grep -c . )
NCODE=$(echo "$FICH" | grep -vcE '^(RAPPORT|RELEVE|FILE-WAGONS|AGENTS|PLAN|TETES|.*\.md$)' )
echo "fichiers: $NF (hors .md/rapports: $NCODE)"
echo "$FICH" | sed 's/^/  /'
# migrations neuves
MIGN=$(git diff --name-status --diff-filter=A "$MB" "$H" -- supabase/migrations | awk '{print $2}')
if [ -n "$MIGN" ]; then echo "migrations NEUVES:"; echo "$MIGN" | sed 's#supabase/migrations/#  #'; else echo "migrations NEUVES: aucune"; fi
MIGM=$(git diff --name-status --diff-filter=MDR "$MB" "$H" -- supabase/migrations | awk '{print $1" "$2}')
if [ -n "$MIGM" ]; then echo "!! migration POSEE modifiee/supprimee:"; echo "$MIGM" | sed 's/^/  /'; fi
# sensibles
for f in src/legacy/App.jsx src/styles.js src/lib/roles.js; do
  L=$(git diff --numstat "$MB" "$H" -- "$f" | awk '{print $1"+/"$2"-"}')
  [ -n "$L" ] && echo "sensible $f: $L"
done
# interdits
INT=$(echo "$FICH" | grep -E '(^|/)ORAKEL-[^/]*\.json$|(^|/)WELT-DUMP\.json$|(^|/)BEWEIS-[^/]*$|(^|/)drehbuch|(^|/)JOURS-BANC|(^|/)JOUBAR|gate-sweep|030100' )
[ -n "$INT" ] && { echo "!! FICHIER INTERDIT:"; echo "$INT" | sed 's/^/  /'; }
echo
