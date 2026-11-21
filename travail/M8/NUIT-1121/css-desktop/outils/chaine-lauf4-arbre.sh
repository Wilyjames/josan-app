#!/bin/bash
# chaine-lauf4.sh <dossier de logs> : la chaîne LAUF 4 ENTIÈRE sur la tête courante de l arbre donné en 2e argument (défaut /home/user/josan-app).
# Codes de sortie nus ; les artefacts sont mesurés puis REVERTÉS (un lot ne les pose pas).
L=$1; W=${2:-/home/user/josan-app}; mkdir -p "$L"; cd "$W" || exit 2; D=scripts/v10/lauf4
echo "tête $(git rev-parse HEAD) branche $(git rev-parse --abbrev-ref HEAD)"
[ -n "$(git status --short)" ] && { echo "arbre non propre : arrêt"; git status --short | head -5; exit 2; }
n=0; p=x; while [ $n -lt 6 ]; do n=$((n+1)); node $D/kontrollen.mjs > "$L/kontrollen-$n.log" 2>&1; e=$?; s=$(git status --short | md5sum | cut -c1-8)$(git diff | md5sum | cut -c1-8); echo "kontrollen.mjs passage $n : $e"; [ "$s" = "$p" ] && break; p=$s; done
echo "kontrollen : point fixe après $n passage(s)"
r() { n=$1; shift; node "$@" > "$L/$n.log" 2>&1; echo "$* : $?"; }
r liens $D/liens.mjs; r liens-plan $D/liens.mjs --plan; r liens-tabellen $D/liens.mjs --tabellen; r liens-ancres $D/liens.mjs --ancres
r profil-tage $D/profil-tage.mjs; r joubar $D/joubar.mjs; r leseplan $D/ecran/leseplan.mjs
r leser-anker $D/leser-anker.mjs --tabelle; r leser-anker-v3 $D/leser-anker.mjs --lots v3 --tabelle; r leser-anker-kontrolle $D/leser-anker.mjs --lots kontrolle --tabelle
r leser-anker-poser $D/leser-anker-poser.mjs
r porte-liens $D/liens.mjs --plan --controle; r porte-refus $D/refus-motif-leer.mjs
echo "artefacts modifiés : $(git status --short | wc -l) fichier(s)"
echo "lignes changées hors horodatage / kopf : $(git diff -U0 | grep '^[+-]' | grep -v '^+++\|^---' | grep -vc 'erzeugtAm\|gemessenAm\|"erzeugt"\|"kopf"')"
git diff -U0 | grep '^[+-]' | grep -v '^+++\|^---' | grep -v 'erzeugtAm\|gemessenAm\|"erzeugt"\|"kopf"' | cut -c1-160 | head -6
git checkout -q -- docs; echo "après revert : $(git status --short | wc -l) fichier(s) modifié(s)"
TZ=Europe/Berlin npx vitest run src/__tests__/lauf4/{ecran-schirmnamen,kontrollen,kontrollen-motif,liens,ecran-befehle,invarianten-register,code-anker-register,leser-anker,leser-anker-tragen,leser-anker-uebertragen,leser-anker-poser,ecran-p5}.test.js src/__tests__/gate-sweep.test.js --maxWorkers=2 > "$L/etape6.log" 2>&1; echo "étape 6 (12 bancs lauf4 + gate-sweep) : $?"; grep "Tests \|Test Files" "$L/etape6.log" | tr -s ' ' | tr '\n' ' '; echo
