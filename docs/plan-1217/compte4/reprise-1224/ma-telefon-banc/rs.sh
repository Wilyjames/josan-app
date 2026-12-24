S=/tmp/claude-0/s/512323973016/scratchpad; cd $S/voll; pkill -9 -f "karte ../karte-"; sleep 1
nohup node scripts/ma-recette-1223/offen.mjs --karte ../karte-heute.tsv --dist ../dist-${1:-neu} --aus $S/rec --port 4821 > $S/rec.log 2>&1 &
for i in $(seq 100); do sleep 1; curl -s --noproxy '*' -m 3 --data-binary 'log("da")' http://127.0.0.1:4821/ | grep -q da && break; done; tail -1 $S/rec.log | cut -c1-200
