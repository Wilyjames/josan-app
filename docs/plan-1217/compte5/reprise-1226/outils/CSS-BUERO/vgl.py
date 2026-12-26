import json,sys,re
S='/tmp/claude-0/s/896468818415/scratchpad/alt/'
b=sys.argv[1] if len(sys.argv)>1 else ''
A={r:json.load(open(S+r+b+'/inv.json')) for r in('r02','r17','n1')}
try: A['n1'].update(json.load(open(S+'n1b'+b+'/inv.json')))
except Exception: pass
n=lambda t:re.sub(r'[^a-zäöüß]+',' ',re.sub(r'\d+','',t.lower())).strip()
for s in A['n1']:
    h=A['n1'][s]; alles={n(x) for k in('reiter','zu','knopf','kopf') for x in h[k]}
    for r in('r17','r02'):
        o=A[r].get(s); 
        if not o: continue
        for k in('kopf','knopf'):
            f=[x for x in o[k] if n(x) and not any(n(x)==y or n(x) in y for y in alles)]
            if f: print(s,r,k,'FEHLT:',f[:40])
    neu=[x for x in h['zu'] if x not in A['r17'].get(s,{}).get('zu',[])]
    if neu: print(s,'NEU ZU:',neu[:15])
    print('--')
