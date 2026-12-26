# fusionne chaque sha ; les listes calculées (docs/AUTOPILOT, docs/ablaeufe-*, *.gen.*, fichenIndex, schalterManifest) gardent la version du train, refaites après
S=/tmp/claude-0/s/982755148180/scratchpad; cd $S/wt-zug2
gen() { git diff --name-only --diff-filter=U | grep -E '^docs/(AUTOPILOT|ablaeufe-121)|\.gen\.(js|json)$|fichenIndex.json|schalterManifest.json' | while read f; do git checkout --ours -- "$f" && git add "$f"; done; }
fertig() { [ -n "$(git diff --name-only --diff-filter=U)" ] && { echo "KONFLIKT $1"; git diff --name-only --diff-filter=U; return 1; }; git add -u; git -c user.name=COMPTE2 -c user.email=compte2@bus commit -qm "Zug 53 : + $1 $2

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01UVC4Srg8TShc5YeVUNWr2w"; echo $1 >> $S/zug53-drin.txt; echo "$1 ok *"; }
[ "$1" = weiter ] && { gen; fertig "$2" "$3" || exit 1; shift 3; }
for x in "$@"; do bash $S/zugm.sh $S/wt-zug2 "Zug 53" $S/zug53-drin.txt $x > $S/zz.txt 2>&1; if [ -n "$(git diff --name-only --diff-filter=U)" ]; then gen; fertig $x "(Listen neu gerechnet)" || exit 1; else tail -1 $S/zz.txt | cut -c1-150; fi; done
