import os,json,sys
d=os.path.dirname(os.path.abspath(__file__));fp=os.path.join(d,'g5-fautes.tsv')
L=[l.rstrip('\n').split('|') for l in open(fp)]
U=json.load(open(sys.argv[1]))
for k,v in U.items():
    f=L[int(k)-1]
    assert f[0].startswith(v[0]),(k,f[0])
    f[4]=v[1]
    if len(v)>2: f[3]=v[2]
open(fp,'w').write('\n'.join('|'.join(f) for f in L)+'\n')
par={}
for f in L:
    for p in f[1].replace('parcours','').replace('(confirmée par revue verlauf)','').split(','):
        p=p.strip()[:3]
        if p.isdigit(): par.setdefault(p,[]).append(f[4].startswith(('CORRIGÉE','DÉCISION')))
print('tout corrigé:',[p for p,v in sorted(par.items()) if all(v)]); print({p:f"{sum(v)}/{len(v)}" for p,v in sorted(par.items())})
