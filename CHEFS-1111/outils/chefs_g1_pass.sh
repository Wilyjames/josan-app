#!/bin/bash
# attend $1 secondes, puis têtes distantes + changements
D=$(dirname "$0"); R=/home/user/josan-app
T=$(( $(date +%s)+${1:-270} )); until [ $(date +%s) -ge $T ]; do sleep 20; done
date -u +%H:%M:%S
git -C $R ls-remote origin a/video-ma-1111 a/lot-c-sid-1111 a/lot-h-banc-rapide-1111 a/lot-j-geld-sicht-1111 a/lot-k-paie-reste-1111 a/lot-l-sicherheit-1111 a/lot-d-feld-merge-1111 a/lot-g-offline-nummern-1111 a/lot-m-ma-schnell-1111 a/rev-koordination-1111 a/train-30-assemblage-1111 coord/train-ecrans-5 | cut -c1-10,41- > $D/heads.new
[ -f $D/heads.old ] && diff $D/heads.old $D/heads.new | grep '^[<>]' || true
cp $D/heads.new $D/heads.old
grep -l "QUESTION AU GROUPE 1" $D/../groupe-*.md 2>/dev/null
ls -la --time-style=+%H:%M $D/../train-30.md $D/../TRAIN.md 2>/dev/null | awk '{print $6,$7}'
git -C $R fetch -q origin a/train-30-assemblage-1111 a/lot-c-sid-1111 2>/dev/null
for x in d:a/lot-d-feld-merge-1111 g:a/lot-g-offline-nummern-1111 j:a/lot-j-geld-sicht-1111 k:a/lot-k-paie-reste-1111 l:a/lot-l-sicherheit-1111 m:a/lot-m-ma-schnell-1111; do h=$(grep "${x#*:}$" $D/heads.new | cut -c1-10); git -C $R merge-base --is-ancestor $h origin/a/train-30-assemblage-1111 2>/dev/null && echo "${x%%:*} $h FONDU"; done
git -C $R show origin/a/lot-c-sid-1111:docs/LOT-C-1111/RAPPORT.md 2>/dev/null | grep -n -E "FINI|F1 \(lot K" | head -4 | cut -c1-160
