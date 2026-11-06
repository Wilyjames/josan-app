#!/bin/bash
# usage: chaine.sh <arbre> <logdir>
cd "$1" || exit 9; L="$2"; mkdir -p "$L"; L4=scripts/v10/lauf4
r(){ n=$1; shift; "$@" > "$L/$n.log" 2>&1; echo "$n=$?"; }
r gate env ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js
for i in 1 2 3 4; do h=$(cat docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json 2>/dev/null | md5sum); r kontrollen$i node $L4/kontrollen.mjs; h2=$(cat docs/AUTOPILOT/VT2609/LAUF-4/drehbuch/*.kontrolle.json 2>/dev/null | md5sum); [ "$h" = "$h2" ] && { echo "pointfixe=$i"; break; }; done
r liens node $L4/liens.mjs; r liensplan node $L4/liens.mjs --plan; r liensT node $L4/liens.mjs --tabellen; r liensA node $L4/liens.mjs --ancres
r profil node $L4/profil-tage.mjs; r joubar node $L4/joubar.mjs; r leseplan node $L4/ecran/leseplan.mjs
r ank1 node $L4/leser-anker.mjs --tabelle; r ank2 node $L4/leser-anker.mjs --lots v3 --tabelle; r ank3 node $L4/leser-anker.mjs --lots kontrolle --tabelle
r poser node $L4/leser-anker-poser.mjs
r porteLiens node $L4/liens.mjs --plan --controle; r porteRefus node $L4/refus-motif-leer.mjs
for t in kontrollen kontrollen-motif liens; do r t_$t npx vitest run src/__tests__/lauf4/$t.test.js; done
