# unter.py <wurzel> <profile…> : self und total nur unter einer Funktion, über alle Profile
import json,sys,re
W=sys.argv[1]; S={};T={};g=0
for f in sys.argv[2:]:
    P=json.load(open(f)); N={n['id']:n for n in P['nodes']}; par={}
    for n in N.values():
        for c in n.get('children',[]): par[c]=n['id']
    nm=lambda n:f"{n['callFrame']['functionName'] or '(anon)'} {re.sub(r'-[^-]*[.]js.*','',n['callFrame']['url'].split('/')[-1])}:{n['callFrame']['lineNumber']+1}"
    sf={}
    for s,d in zip(P['samples'],P['timeDeltas']): sf[s]=sf.get(s,0)+d
    for i,v in sf.items():
        ch=[];x=i
        while x is not None: ch.append(nm(N[x])); x=par.get(x)
        if not any(c.startswith(W+' ') for c in ch): continue
        g+=v; S[ch[0]]=S.get(ch[0],0)+v
        for c in set(ch[:[k for k,c in enumerate(ch) if c.startswith(W+' ')][-1]]): T[c]=T.get(c,0)+v
print('summe',round(g/1e3)); 
print('self'); [print(f"  {v/1e3:6.0f} {k}") for k,v in sorted(S.items(),key=lambda x:-x[1])[:28]]
print('total'); [print(f"  {v/1e3:6.0f} {k}") for k,v in sorted(T.items(),key=lambda x:-x[1])[:60]]
