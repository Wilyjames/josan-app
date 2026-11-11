#!/bin/bash
# usage: tour.sh [attente_s] — attend, puis têtes distantes : n'affiche que les changements
cd "$(dirname "$0")"
t=$(( $(date +%s) + ${1:-280} )); until [ $(date +%s) -ge $t ]; do sleep 20; done
R=/home/user/josan-app
git -C $R ls-remote origin 'refs/heads/a/rev-*-1111' 'refs/heads/a/wagon-2*' 'refs/heads/coord/train-ecrans-5' 'refs/heads/claude/coord-trains-27-28-pamhni' 'refs/heads/a/lot-c*' 'refs/heads/a/rev-lib-1111' 2>/dev/null | cut -c1-10,41- | sed 's#refs/heads/##' | grep -E "abwesenheit|bestaetigung|chat|dateien|datencenter|diagnose|dispoteam|dokumentation|durchfuehrung|erfahrung|einsatzst|fahrgem|wagon|train|rev-lib" | sort -k2 > tetes.new
[ -f tetes.old ] || cp tetes.new tetes.old
diff tetes.old tetes.new | grep '^[<>]' ; cp tetes.new tetes.old
git -C $R fetch -q origin coord/train-ecrans-5 2>/dev/null; git -C $R merge-base --is-ancestor 8aa466e7f0 origin/coord/train-ecrans-5 2>/dev/null && echo "TRAIN CONTIENT WAGON 2.1"
date -u +%H:%M:%S
for h in 37f525fa75 3f1630482b ca405315ac a22285d3c6 ab02a0a9d3 3b6e6be0a4 61524bbb84 992228966b b406f4fc27 9fab73b364; do git -C $R merge-base --is-ancestor $h origin/coord/train-ecrans-5 2>/dev/null && echo "DANS LE TRAIN: $h"; done
grep -h "QUESTION AU GROUPE 2" -A 2 ../groupe-[134567].md | cut -c1-500
grep -c "AVENANT" ../BRIEF.md
