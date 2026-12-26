# kette.py <profil> <fonction> : les chaînes d'appelants qui mènent à la fonction, avec leur temps
import json,sys,re
P=json.load(open(sys.argv[1])); N={n['id']:n for n in P['nodes']}; par={}
for n in N.values():
    for c in n.get('children',[]): par[c]=n['id']
def nm(n): c=n['callFrame']; return f"{c['functionName'] or '(anon)'}@{re.sub(r'-[^-]*[.]js.*','',c['url'].split('/')[-1])}:{c['lineNumber']+1}"
K={}; t=0; Z={}
for s,d in zip(P['samples'],P['timeDeltas']):
    x=s; ch=[]
    while x is not None: ch.append(nm(N[x])); x=par.get(x)
    ch=ch[::-1]; h=[i for i,c in enumerate(ch) if c.split('@')[0]==sys.argv[2]]
    if h: k=' > '.join(ch[1:h[0]+1]); K[k]=K.get(k,0)+d; Z.setdefault(k,[t,t])[1]=t
    t+=d
for k,v in sorted(K.items(),key=lambda x:-x[1])[:8]: print(f"{v/1e3:.0f} ms [{Z[k][0]/1e3:.0f}-{Z[k][1]/1e3:.0f}] {k}\n")
