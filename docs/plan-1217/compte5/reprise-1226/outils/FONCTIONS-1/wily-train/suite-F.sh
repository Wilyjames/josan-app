#!/bin/bash
# l6 -> lehrerF (2 tours, départ lehrerE) -> élève de F. Reprend où il s'est arrêté.
cd "$(dirname "$0")"; while pgrep -f "[e]leve-E.sh" >/dev/null; do sleep 5; done
G=/home/user/josan-app; export GIT_AUTHOR_NAME="$(git -C $G config user.name)" GIT_AUTHOR_EMAIL="$(git -C $G config user.email)"
[ -f ml/lehrerF.fertig ] || { GROSS=e5b FAEDEN=4 v/bin/python lehrer3.py ml/l6.tsv ml/lehrerF.pt 2 ml/lehrerE.pt >> ml/lehrerF.log 2>&1 && touch ml/lehrerF.fertig || { echo FEHLER lehrerF; exit 1; }; }
SAETZE=ml/l6.tsv v/bin/python viel3.py ml/vielF.tsv 9 ml/lehrerF.pt >> ml/vielF.log 2>&1 || { echo FEHLER vielF; exit 1; }
mkdir -p f; echo lehrerF und vielF FERTIG
