# strecke.py <profil> [min ms] : chaque long bloc sans repos, avec l'arbre des fonctions les plus lourdes dedans
import json,sys,re
P=json.load(open(sys.argv[1])); MIN=float(sys.argv[2]) if len(sys.argv)>2 else 200; TOP=int(sys.argv[3]) if len(sys.argv)>3 else 45
N={n['id']:n for n in P['nodes']}; par={}
for n in N.values():
    for c in n.get('children',[]): par[c]=n['id']
def nm(n):
    c=n['callFrame']; return f"{c['functionName'] or '(anon)'} {re.sub(r'-[^-]*[.]js.*','',c['url'].split('/')[-1])}:{c['lineNumber']+1}"
idle={i for i,n in N.items() if n['callFrame']['functionName'] in('(idle)','(program)')}
t=0; blocks=[]; cur=None; last=0
for s,d in zip(P['samples'],P['timeDeltas']):
    if s in idle:
        if cur and t+d-cur[1]>30000: blocks.append(cur); cur=None
    else:
        if not cur: cur=[t,t,{}]
        cur[2][s]=cur[2].get(s,0)+d; cur[1]=t+d
    t+=d
if cur: blocks.append(cur)
print('dauer',round(t/1e3),'belegt',round(sum(b[1]-b[0] for b in blocks)/1e3))
for b in blocks:
    ms=(b[1]-b[0])/1e3
    if ms<MIN: continue
    print(f"\n### ab {b[0]/1e3:.0f} ms, {ms:.0f} ms"); S={};T={};D={}
    for i,v in b[2].items():
        S[nm(N[i])]=S.get(nm(N[i]),0)+v; x=i; seen=set(); ch=[]
        while x is not None: ch.append(nm(N[x])); x=par.get(x)
        for d,k in enumerate(reversed(ch)):
            if k not in seen: seen.add(k); T[k]=T.get(k,0)+v; D[k]=min(D.get(k,99),d)
    print(' total:'); 
    for k,v in sorted(T.items(),key=lambda x:-x[1])[:TOP]: print(f"   {v/1e3:7.0f} t{D[k]:<3} {k}")
    print(' self:')
    for k,v in sorted(S.items(),key=lambda x:-x[1])[:18]: print(f"   {v/1e3:7.0f} {k}")
