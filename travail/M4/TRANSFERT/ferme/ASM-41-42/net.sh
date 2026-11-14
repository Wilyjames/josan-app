#!/bin/bash
# apport net d'une branche, gel retiré (voir plus haut) ; ETAT-CIBLE recomposé au niveau JSON depuis les commits a..b
GEL=${GEL:-bb2bd27e98}; cd ${WT:-~/v41}; G="git -c user.name=ASM-41-42 -c user.email=ASM-41-42@bus"
it=$1; fen=$2; br=$3; a=$4; b=$5; shift 5
mt(){ local c=${1%%+*} rest="${1#*+}"; [ "$rest" = "$1" ] && rest=""; for o in ${rest//+/ } $GEL; do out=$(git merge-tree --write-tree --name-only $c $o); rc=$?; t=$(echo "$out" | head -1); if [ $rc != 0 ]; then x=$(echo "$out" | sed -n '2,/^$/p' | grep -v '^$' | grep -vx 'docs/schalter/ETAT-CIBLE.json'); [ -n "$x" ] && { echo "CONFLIT virtuel $c+$o : $x" >&2; return 1; }; fi; c=$(git commit-tree $t -p $c -p $o -m v); done; echo $c; }
t1=$(mt $a) || exit 1; t2=$(mt $b) || exit 1
git diff --name-only $t1 $t2 | grep -E 'migrations/|\.sql$|src/legacy/App.jsx|src/styles.js|src/lib/roles.js|src/lib/backup.js|echtzeitKarte|ORAKEL-|WELT-DUMP' && { echo "INTERDIT dans l'apport net : renvoi"; exit 1; }
if ! git diff --binary $t1 $t2 -- . ':!docs/schalter/ETAT-CIBLE.json' | git apply --3way --index 2>/tmp/claude-0/ap-net.log; then
  U=$(git diff --name-only --diff-filter=U); rest=""
  for f in $U; do if printf '%s\n' "$@" | grep -qx "$f"; then git show ${b##*+}:$f > $f; git add $f; elif python3 ~/ferme/combine.py $f $t1 >/dev/null 2>&1; then git add $f; echo "  combiné : $f"; else rest="$rest $f"; fi; done
  [ -n "$rest" ] && { echo "CONFLIT $fen :$rest"; exit 1; }
fi
ea=${a%%+*}; eb=${b##*+}; if ! git diff --quiet $t1 $t2 -- docs/schalter/ETAT-CIBLE.json 2>/dev/null || ! git diff --quiet $ea $eb -- docs/schalter/ETAT-CIBLE.json; then python3 ~/ferme/etat_merge.py $ea $eb || exit 1; git add docs/schalter/ETAT-CIBLE.json; fi
$G commit -q -m "t${TR:-41} $it · $fen · $br@$b (apport net de $a..$b, gel $GEL retiré)" && echo "OK $fen" && { ~/ferme/build.sh >/dev/null || { echo "BUILD ROUGE après $fen"; exit 3; }; }
