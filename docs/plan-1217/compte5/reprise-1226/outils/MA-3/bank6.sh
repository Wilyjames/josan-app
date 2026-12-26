S=/tmp/claude-0/s/498499944472/scratchpad; cd $S/wt6; true
node scripts/ma-sachen-1223/offen.mjs --karte $S/pr3-aus/schluessel.tsv --port 4960 --an zwilling:vier_apps_1226 --dist $S/z6bank/dist > $S/offen6.log 2>&1 & BP=$!
for i in $(seq 1 60); do grep -q offen$ $S/offen6.log && break; sleep 2; done
for n in "$@"; do rm -f $S/$n; curl -s -m 1500 --data-binary @$S/$n.js localhost:4960/ ; done; kill $BP; echo FERTIG
