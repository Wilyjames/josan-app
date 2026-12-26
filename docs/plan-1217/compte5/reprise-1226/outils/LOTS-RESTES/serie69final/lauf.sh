#!/bin/bash
# LOTS-RESTES : lauf.sh <Baum> <Liste> <Name> [Teil=200] : spielt die Liste in Stücken und schreibt nach jedem Stück die roten Bänke (Name.stand)
S=/tmp/claude-0/s/200045424007/scratchpad; cd "$1" || exit 1; L=$2; N=$3; T=${4:-200}; D=$S/lauf-$N; mkdir -p "$D"; split -d -a 3 -l "$T" "$L" "$D/t."; : > "$S/$N.stand"
for t in "$D"/t.[0-9][0-9][0-9]; do [ -s "$t" ] || continue
TZ=Europe/Berlin timeout 2400 node node_modules/vitest/vitest.mjs run --maxWorkers=3 --testTimeout=90000 --reporter=json --outputFile="$t.json" $(cat "$t") > "$t.log" 2>&1; rc=$?
python3 - "$t" $rc "$PWD" >> "$S/$N.stand" <<'P'
import json,sys,time
t,rc,w=sys.argv[1:4]; soll={x.strip() for x in open(t) if x.strip()}
try: d=json.load(open(t+'.json'))
except Exception as e: print(time.strftime('%H:%M'),t[-3:],'KEIN BERICHT rc',rc,e); sys.exit()
ist={x['name'].split(w+'/')[1] for x in d['testResults']}
print(time.strftime('%H:%M'),t[-3:],'soll',len(soll),'ist',len(ist),'grün',d['numPassedTests'],'rot',d['numFailedTests'],'übersprungen',d['numPendingTests'],'rc',rc)
for x in sorted(soll-ist): print('  FEHLT',x)
for x in d['testResults']:
    n=x['name'].split(w+'/')[1]; r=[a for a in x['assertionResults'] if a['status']=='failed']
    if x['status']=='failed' and not r: print('  ROT DATEI',n,(x.get('message') or '')[:250].replace('\n',' '))
    for a in r: print('  ROT',n,'>',a['title'][:120],'|',(a['failureMessages'] or [''])[0][:300].replace('\n',' '))
P
done; echo "FERTIG $(date +%H:%M)" >> "$S/$N.stand"
