S=__S__; cd $S/wt5; pkill -9 -f "ma-sachen-1223/offen.mjs"; sleep 2
node scripts/ma-sachen-1223/offen.mjs --karte $S/pr3-aus/schluessel.tsv --port 4950 --dist $S/z0bank/dist > $S/offen.log 2>&1 &
for i in $(seq 1 60); do grep -q offen$ $S/offen.log && break; sleep 2; done
for n in "$@"; do rm -f $S/$n; curl -s -m 1500 --data-binary @$S/$n.js localhost:4950/ ; done; kill %1; echo FERTIG
