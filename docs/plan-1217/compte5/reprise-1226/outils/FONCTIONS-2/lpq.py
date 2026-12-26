import json,re,sys
n=lambda t:re.sub(r'[^a-zäöüß0-9]+',' ',t.lower()).strip()
G={'gut':[],'schlecht':[]}
for f in ('hk','hn','h3','ho'):
    try: A=json.load(open(f+'.json'))
    except Exception: continue
    Z={}
    for k,v in A.items():
        if not isinstance(v,dict) or 'v5' not in v: continue
        z=Z.setdefault(k[0],[0,0,0]); z[0]+=1; z[1]+=n(v['heute'])==n(v['satz']); z[2]+=n(v['v5'])==n(v['satz']); G['gut' if n(v['v5'])==n(v['satz']) else 'schlecht'].append((v['lp_v5'],k,v['satz'],v['v5']))
    print(f,Z)
for a in (-.4,-.6,-.8,-1,-1.2): print(a,{k:sum(x[0]<a for x in v) for k,v in G.items()},{k:len(v) for k,v in G.items()})
print([x for x in G['gut'] if x[0]<-.6]); print(*[x for x in G['schlecht'] if re.search('krank',x[3].lower()) and 'krank' not in x[2].lower()],sep='\n')
