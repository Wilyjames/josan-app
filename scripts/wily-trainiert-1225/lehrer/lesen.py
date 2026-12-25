# argv: ziel.tsv N lehrer1.pt[:e5b] ... : N gestörte Fassungen je Satz + Original, gemittelt gelesen -> « Satz ⇥ b|ma ⇥ Klasse Anteil … »
import sys,os,subprocess
ziel,N,LL=sys.argv[1],int(sys.argv[2]),sys.argv[3:]
import json,random,re
ROH=sys.argv[0] and os.environ['ROH']
def lade(spec):
    f,g=(spec.split(':')+['e5'])[:2]; os.environ['GROSS']=g; ns={}; sys.argv=['x',ROH,'x','0']; exec(open('lehrer.py').read().split("if __name__")[0],ns)
    t=ns['torch']; o=t.load(f,weights_only=True); ns['KL'][:]=o['kl']; m=ns['M'](); m.h=t.nn.Linear(ns['DIM'],len(o['kl'])); m.load_state_dict(o['m'],strict=False); mm=ns['ma']; ns['HM']=t.tensor([mm(k) or k=='nix' for k in o['kl']]); ns['HB']=t.tensor([not mm(k) for k in o['kl']]); return ns,m
NS=[lade(x) for x in LL]; ns=NS[0][0]; D=ns['D']; random.seed(11); st=ns['st']; ma=ns['ma']
def hart(s):
    w=s.split()
    if len(w)>4: w=[x for x in w if random.random()>.22] or w
    if len(w)>5 and random.random()<.3: i=random.randrange(1,len(w)-1); w=w[i:]+w[:i]
    return st(' '.join(w))
X=[]
for k,s in D:
    h=ma(k); X.append((s,h)); X+=[((st if i%2==0 else hart)(s),h) for i in range(N)]
seh=set(); Y=[]
for s,h in X:
    n=(' '.join(re.findall(r'\w+',s.lower())),h)
    if n[0] and n not in seh: seh.add(n); Y.append((s,h))
print(len(Y),flush=True); summ=[{} for _ in Y]
for nz,m in NS:
    for a in range(0,len(Y),4096):
        R=nz['klass'](m,Y[a:a+4096],128)
        for j,r in enumerate(R):
            v,i=r.topk(6)
            for p,q in zip(v.tolist(),i.tolist()): d=summ[a+j]; d[nz['KL'][q]]=d.get(nz['KL'][q],0)+p/len(NS)
        if a%40960==0: print(a,flush=True)
with open(ziel,'w') as f:
    for (s,h),d in zip(Y,summ):
        l=sorted(d.items(),key=lambda x:-x[1])[:6]; t=sum(p for _,p in l); f.write('\t'.join([' '.join(s.split()),'ma' if h else 'b']+[f'{k.replace(" ","_")} {p/t:.3f}' for k,p in l if p/t>.004])+'\n')
