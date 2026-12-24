#!/bin/bash
# bank.sh <arbre> <étiquette> <chemins…> : 4 morceaux en parallèle, un ouvrier chacun
cd $1; L=/tmp/claude-0/s/414782769455/scratchpad/$2; shift 2
for i in 1 2; do npx vitest run --shard=$i/2 --maxWorkers=1 --reporter=json --outputFile=$L.$i.json "$@" > $L.$i.log 2>&1 & done; wait
python3 - $L <<'P'
import json,sys
L=sys.argv[1];ok=ro=0;r=[]
for i in range(1,3):
    try:j=json.load(open(f'{L}.{i}.json'))
    except Exception as e: print('MORCEAU SANS RÉSULTAT',i,e);continue
    ok+=j['numPassedTests'];ro+=j['numFailedTests']
    for t in j['testResults']:
        n=t['name'].split('/src/')[-1];f=[a for a in t['assertionResults'] if a['status']=='failed']
        for a in f:r.append(n+' :: '+a['fullName']+' :: '+(a['failureMessages'] or [''])[0][:260].replace('\n',' '))
        if t['status']=='failed' and not f:r.append(n+' :: FICHIER :: '+t.get('message','')[:300].replace('\n',' '))
print('verts',ok,'rouges',ro);print('\n'.join(sorted(r)))
P
