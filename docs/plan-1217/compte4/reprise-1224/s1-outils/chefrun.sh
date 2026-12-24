S=/tmp/claude-0/s/027200569487/scratchpad; cd $S/reu; DIST=$S/banks/dist KARTE=$S/cles.tsv BANK_TMP=$S/banks AN=${AN:-josan:zwilling_eins_1223} BILD=0 timeout 560 node scripts/smart-fragen-1223/probe-dist.mjs $S/b2/$1 360 ${3:-chefin} $2 </dev/null >$S/b2/$1.log 2>&1
python3 - $1 <<'P'
import json,sys
for d in json.load(open('/tmp/claude-0/s/027200569487/scratchpad/b2/'+sys.argv[1]+'/bericht.json')):
    if 'frage' in d: print('>>',d['frage'],'=>',d['antwort'][14:330].replace('\n',' '))
P
