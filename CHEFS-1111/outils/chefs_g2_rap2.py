# rap2.py — pour chaque a/rev-<nom>-1111 : fichier de rapport présent sur origin (racine RAPPORT-*.md d'abord) → rapports.json
import json,subprocess
R='/home/user/josan-app'
d=json.load(open('data.json')); out={}
def g(*a): return subprocess.run(['git','-C',R]+list(a),capture_output=True,text=True).stdout
for nn,nom in d['noms'].items():
    b=f'origin/a/rev-{nom}-1111'
    root=[x for x in g('ls-tree','--name-only',b).splitlines() if x.upper().startswith('RAPPORT')]
    if root: out[nn]=root[0]; continue
    fs=[x for x in g('log','--format=','--name-only','-40','--no-merges',b).splitlines() if any(k in x.lower() for k in ('rapport','revue-1111','hors-perimetre','tranche')) and x.endswith('.md')]
    seen=[]
    for x in fs:
        if x not in seen and nom.split('-')[0] in x.lower(): seen.append(x)
    out[nn]=seen[0] if seen else ''
json.dump(out,open('rapports.json','w'),ensure_ascii=False,indent=0)
for k,v in out.items(): print(k,d['noms'][k],'|',v)
