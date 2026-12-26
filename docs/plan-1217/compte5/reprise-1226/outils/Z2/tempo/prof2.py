import json,sys,re
P=json.load(open(sys.argv[1])); N={n['id']:n for n in P['nodes']}; par={}
for n in N.values():
    for c in n.get('children',[]): par[c]=n['id']
F={};R={}
def isre(n): return n['callFrame']['functionName'].startswith('RegExp')
tot=0
for s,d in zip(P['samples'],P['timeDeltas']):
    n=N[s];tot+=d
    if isre(n):
        x=par.get(s); c=N[x]['callFrame']; k='RE in '+c['functionName']+' '+c['url'].split('/')[-1].split('?')[0]; R[k]=R.get(k,0)+d; n=N[x]
    u=n['callFrame']['url'].split('/')[-1].split('?')[0]; F[u]=F.get(u,0)+d
print(tot/1e3)
for D in(F,R):
    print('---',sum(D.values())/1e3)
    for k,v in sorted(D.items(),key=lambda x:-x[1])[:32]: print(f"{v/1e3:7.0f} {k}")
