#!/bin/bash
# Grande série du 67, une partie. Dans un arbre propre sur 2f647c0561a, après « npm ci » : bash <ce fichier> 06
#  Rend : demandés, rendus, verts, fichiers pas joués, chaque rouge. Une partie à la fois, 3 travailleurs (16 Go) ; rien d'autre de lourd en même temps.
D=$(cd "$(dirname "$0")" && pwd); k=$1; export TZ=Europe/Berlin; A=${AUS:-/tmp}/serie67-$k
[ -s "$D/teil.$k" ] || { echo "keine Liste $k"; exit 2; }
for f in $(cat "$D/teil.$k"); do [ -f "$f" ] || echo "FEHLT IM BAUM $f"; done
node node_modules/vitest/vitest.mjs run --project baenke --maxWorkers=3 --testTimeout=90000 --reporter=json --outputFile=$A.json $(cat "$D/teil.$k") > $A.log 2>&1; echo "teil $k rc $?"
python3 - "$A.json" "$D/teil.$k" "$PWD/" <<'P'
import json,sys
d=json.load(open(sys.argv[1])); w=sys.argv[3]; ist={t['name'].replace(w,'') for t in d['testResults']}; soll={x.strip() for x in open(sys.argv[2]) if x.strip()}
print('verlangt',len(soll),'geliefert',len(ist),'gruen',d['numPassedTests'],'nicht gespielt',sorted(soll-ist))
for t in d['testResults']:
    n=t['name'].replace(w,'')
    for a in t['assertionResults']:
        if a['status']=='failed': print('ROT',n,'>',a['title'][:160],'|',(a['failureMessages'] or [''])[0][:240].replace('\n',' '))
    if t['status']=='failed' and not t['assertionResults']: print('ROT DATEI',n,t.get('message','')[:240])
P
