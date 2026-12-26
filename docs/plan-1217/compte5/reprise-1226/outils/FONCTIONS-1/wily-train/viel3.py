# argv: ziel.tsv N  : viele neue Fassungen je Satz mit Nachbarwörtern, vom Lehrer gelesen
import sys,os,re,random,collections,time
ZIEL,N=sys.argv[1],int(sys.argv[2]); S='/tmp/claude-0/s/796209285668/scratchpad/train/'; ROH=S+os.environ.get('SAETZE','ml/l5s.tsv'); os.environ['GROSS']='e5b'; LEHR=sys.argv[3]; START=int(os.environ.get('START','0')); BIS=int(os.environ.get('BIS','0')); ns={}; sys.argv=['x',ROH,'x','0']; exec(open('lehrer2.py').read().split("if __name__")[0],ns)
t=ns['torch']; F=ns['F']; o=t.load(S+LEHR,weights_only=True); KL=ns['KL']; KL[:]=o['kl']; ns['HM']=t.tensor([ns['ma'](k) or k=='nix' for k in KL]); ns['HB']=t.tensor([not ns['ma'](k) for k in KL]); m=ns['M'](); m.load_state_dict(o['m'],strict=False); m.eval(); KL=ns['KL']; HM,HB=ns['HM'],ns['HB']; D=ns['D']; ma=ns['ma']; st=ns['st']; bt=ns['bt']; random.seed(23)
from wordfreq import top_n_list
c=collections.Counter(w for _,s in D for w in re.findall(r'[a-zäöüß]{4,}',s.lower())); wl=[w for w in top_n_list('de',45000) if re.fullmatch(r'[a-zäöüß]{4,}',w)]; V=list(dict.fromkeys([w for w,_ in c.most_common()]+wl)); print(len(c),len(V),flush=True)
def enc(L,pre='query: '):
    R=[]
    with t.no_grad(), t.autocast('cpu',t.bfloat16):
        for a in range(0,len(L),256):
            b=ns['tok']([pre+x for x in L[a:a+256]],padding=True,return_tensors='pt'); h=m.e(**b).last_hidden_state; q=b['attention_mask'][...,None]; R.append(F.normalize(((h*q).sum(1)/q.sum(1)).float(),dim=1))
    return t.cat(R)
t0=time.time(); E=enc(V); E=F.normalize(E-E.mean(0),dim=1); print('Wörter',time.time()-t0,flush=True); nb={}
Q=[i for i,w in enumerate(V) if w in c]
for a in range(0,len(Q),512):
    J=Q[a:a+512]; v,i=(E[J]@E.T).topk(14)
    for j,vv,ii in zip(J,v.tolist(),i.tolist()): nb[V[j]]=[V[x] for x,y in zip(ii,vv) if x!=j and y>.45]
for w in ['unauffindbar','verloren','quittung','schlüssel','absagen','urlaub','rechnung']: print(w,nb.get(w),flush=True)
MUSS=set('nicht kein keine keinen nein doch wieder zurück'.split())
def tausch(s,p):
    def r(x):
        w=x[0]; l=nb.get(w.lower())
        if not l or w.lower() in MUSS or random.random()>p: return w
        y=random.choice(l); return y.capitalize() if w[0].isupper() else y
    return re.sub(r'[A-Za-zÄÖÜäöüß]{4,}',r,s)
VOR=['also ','ähm, ','du, ','sag mal, ','hör mal, ','ich wollte sagen, ','kannst du mal ','bitte ','moin, ','könntest du bitte ','ich glaub ','so, ','wily, ']; NACH=[' bitte',' danke',' gell',' ja',' mal eben',' wenn es geht',', und zwar schnell',' und sag bescheid',' heute noch',', das ist wichtig']
def hart(s):
    w=s.split()
    if len(w)>4: w=[x for x in w if random.random()>.2] or w
    if len(w)>5 and random.random()<.3: i=random.randrange(1,len(w)-1); w=w[i:]+w[:i]
    return ' '.join(w)
def neu(s,i):
    if i%3==0: x=tausch(s,.45)
    elif i%3==1: x=tausch(hart(s),.3)
    else: x=(random.choice(VOR) if random.random()<.5 else '')+tausch(s,.2)+(random.choice(NACH) if random.random()<.4 else '')
    return st(x) if random.random()<.5 else x
norm=lambda s:' '.join(re.findall(r'\w+',s.lower())); import json; tabu={norm(d['s']) for d in json.load(open(S+'ml/pruef.json'))}|{norm(x) for d in json.load(open(S+'ml/pruef-z0.json')) for x in ([d['s']] if isinstance(d,dict) else [z for z in d if isinstance(z,str)])}
import hashlib; geh=set().union(*json.load(open(S+'ml/sperre.json')).values()); hh=lambda n:hashlib.sha256(n.encode()).hexdigest()[:24]
seh=set(); Y=[]
for k,s in D:
    h=ma(k); s0=' '.join(s.split()); n0=(norm(s0),h)
    if n0[0] and n0 not in seh and n0[0] not in tabu and hh(n0[0]) not in geh: seh.add(n0); Y.append((s0,h))
    for i in range(N if len(s)<160 else 2):
        x=' '.join(neu(s,i).split()); n=(norm(x),h)
        if n[0] and n[0] not in tabu and hh(n[0]) not in geh and n not in seh: seh.add(n); Y.append((x,h))
random.shuffle(Y); print(len(Y),flush=True); DA=(sum(1 for _ in open(ZIEL)) if os.path.exists(ZIEL) else 0)//4096*4096; Y=Y; os.path.exists(ZIEL) and open(ZIEL,'r+').truncate(sum(len(l.encode()) for l in __import__('itertools').islice(open(ZIEL),DA))); print('schon da',DA,flush=True); f=open(ZIEL,'a'); t0=time.time()
for a in range(DA,len(Y),4096):
    X=Y[a:a+4096]; I=sorted(range(len(X)),key=lambda i:len(X[i][0])); R=[None]*len(X)
    with t.no_grad():
        for b in range(0,len(I),128):
            J=I[b:b+128]; h=t.stack([HM if X[j][1] else HB for j in J])
            with t.autocast('cpu',t.bfloat16): z=m(bt([X[j][0] for j in J]),h)
            p,i=F.softmax(z.float(),1).topk(6)
            for j,pp,ii in zip(J,p.tolist(),i.tolist()): R[j]=(pp,ii)
    for (s,h),(pp,ii) in zip(X,R):
        su=sum(pp); f.write('\t'.join([s,'ma' if h else 'b']+[f'{KL[i].replace(" ","_")} {p/su:.3f}' for p,i in zip(pp,ii) if p/su>.004])+'\n')
    f.flush(); print(a+len(X),f'{time.time()-t0:.0f}s',flush=True)
