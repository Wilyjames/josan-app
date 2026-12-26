import json,sys,re
P=json.load(open(sys.argv[1])); N={n['id']:n for n in P['nodes']}; self={}
for s,d in zip(P['samples'],P['timeDeltas']): self[s]=self.get(s,0)+d
tot=sum(self.values()); par={}
for n in N.values():
    for c in n.get('children',[]): par[c]=n['id']
def nm(n):
    c=n['callFrame']; u=re.sub(r'\?.*','',c['url']).split('/')[-1]; return f"{c['functionName'] or '(anon)'} {u}:{c['lineNumber']+1}:{c['columnNumber']}"
S={};T={}
for i,v in self.items():
    n=N[i]; S[nm(n)]=S.get(nm(n),0)+v; seen=set(); x=i
    while x is not None:
        k=nm(N[x])
        if k not in seen: seen.add(k); T[k]=T.get(k,0)+v
        x=par.get(x)
print('total',tot/1e3)
print('--- self'); 
for k,v in sorted(S.items(),key=lambda x:-x[1])[:45]: print(f"{v/tot*100:5.1f}% {v/1e3:8.0f} {k}")
print('--- total')
for k,v in sorted(T.items(),key=lambda x:-x[1])[:110]: print(f"{v/tot*100:5.1f}% {v/1e3:8.0f} {k}")
