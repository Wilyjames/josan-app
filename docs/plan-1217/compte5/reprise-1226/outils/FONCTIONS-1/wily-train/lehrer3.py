import os,sys,json,re,random,time,math,torch,torch.nn as nn,torch.nn.functional as F
from transformers import PreTrainedTokenizerFast,AutoModel
S='/tmp/claude-0/s/796209285668/scratchpad/train/'; ROHD=sys.argv[1]; AUS=sys.argv[2]; EP=int(sys.argv[3]); random.seed(5); torch.manual_seed(5); torch.set_num_threads(int(os.environ.get('FAEDEN','4')))
Z=[l.rstrip('\n').split('\t') for l in open(ROHD)]
norm=lambda s:' '.join(re.findall(r'\w+',s.lower()))
weg={norm(z[2]) for z in Z if False}|{norm(d['s']) for d in json.load(open(S+'ml/pruef.json'))}
seh=set();D=[]
for k,q,s in Z:
    if norm(s) in weg or (k,norm(s)) in seh: continue
    seh.add((k,norm(s))); D.append((k,s))
GL=[g for g in re.search(r'`(.*?)`',open(S+'e/src/lib/assistent/trainiert/gleich1225.js').read(),re.S).group(1).strip().split('\n')]; GL=[g.split(',') for g in GL]
KL=sorted({d[0] for d in D}); nr={k:i for i,k in enumerate(KL)}; ma=lambda k:bool(re.match(r'(?:ma[-_]|wetter$)',k))
HM=torch.tensor([ma(k) or k=='nix' for k in KL]); HB=torch.tensor([not ma(k) for k in KL])
Zw=torch.eye(len(KL))
for g in GL:
    i=[nr[x] for x in g if x in nr]
    for a in i:
        for b in i: Zw[a,b]=1
P=S+'hf/'+os.environ.get('GROSS','e5'); DIM=768 if P.endswith('b') else 384; tok=PreTrainedTokenizerFast(tokenizer_file=P+'/tokenizer.json',pad_token='<pad>',cls_token='<s>',sep_token='</s>',unk_token='<unk>'); enc=AutoModel.from_pretrained(P); enc.embeddings.word_embeddings.weight.requires_grad=False
class M(nn.Module):
    def __init__(s): super().__init__(); s.e=enc; s.h=nn.Linear(DIM,len(KL)); s.d=nn.Dropout(.1)
    def forward(s,b,haus):
        o=s.e(**b).last_hidden_state; m=b['attention_mask'][...,None]; v=(o*m).sum(1)/m.sum(1); return s.h(s.d(F.normalize(v,dim=1)*20)).masked_fill(~haus,-1e4)
L=[('st','schd'),('t','d'),('p','b'),('k','g'),('ei','oi'),('ei','ee'),('au','oo'),('ich','ick'),('g','j'),('en ','e '),('en ','a '),('ch','sch'),('pf','f'),('er ','a '),('nicht','net'),('ist','is')]
def st(s):
    r=random.random
    if r()<.35: s=s.lower()
    if r()<.5: s=s.rstrip('?.!')
    if r()<.4:
        for _ in range(random.randint(1,3)): a,b=random.choice(L); s=s.replace(a,b,1)
    if r()<.3 and len(s)>8:
        for _ in range(random.randint(1,2)):
            i=random.randrange(1,len(s)-2); s=(s[:i]+s[i+1:]) if r()<.5 else s[:i]+s[i+1]+s[i]+s[i+2:]
    w=s.split()
    if len(w)>5 and r()<.2: del w[random.randrange(len(w))]
    return ' '.join(w)
def bt(x): return tok(['query: '+s for s in x],padding=True,truncation=True,max_length=56,return_tensors='pt')
def klass(m,X,batch=64):   # X: [(satz, istma)] -> probs
    m.eval(); R=[None]*len(X); I=sorted(range(len(X)),key=lambda i:len(X[i][0]))
    with torch.no_grad():
        for a in range(0,len(I),batch):
            J=I[a:a+batch]; h=torch.stack([HM if X[j][1] else HB for j in J]); p=F.softmax(m(bt([X[j][0] for j in J]),h).float(),1)
            for j,q in zip(J,p): R[j]=q
    m.train(); return R
def messen(m,name,E):
    R=klass(m,[(e['s'],e['ma']) for e in E]); a=b=si=sf=n=0; of=[0,0]
    for e,p in zip(E,R):
        p=p@Zw.T; t=[]
        for i in p.argsort(descending=True)[:12].tolist():
            if not any(Zw[i,j] for j in t): t.append(i)
        t=t[:3]
        if e['k']=='-': of[0]+=1; of[1]+=bool(re.match(r'nix|(ma_)?[wx]:',KL[t[0]])); continue
        ziele=e.get('o') or [e['k']]; ok=[any(KL[i]==z or (z in nr and Zw[i,nr[z]]) for z in ziele) for i in t]; n+=1; a+=ok[0]; b+=any(ok); s=p[t[0]]>=.8; si+=int(s); sf+=int(s and not ok[0])
    print(name,f'eins {100*a/n:.1f} drei {100*b/n:.1f} sicher {100*si/n:.0f}% davon falsch {100*sf/max(1,si):.1f}%','ohne',of,flush=True)
if __name__=='__main__':
    PR=json.load(open(S+'ml/pruef.json')); EV={q:[e for e in PR if e['q']==q] for q in('serie1','serie2','fragen')}
    m=M(); 
    if len(sys.argv)>4:
        o=torch.load(sys.argv[4],weights_only=True); z=o['m']; alt={k:i for i,k in enumerate(o['kl'])}
        hw=z.pop('h.weight'); hb=z.pop('h.bias'); m.load_state_dict(z,strict=False)
        with torch.no_grad():
            for k,i in nr.items():
                if k in alt: m.h.weight[i]=hw[alt[k]]; m.h.bias[i]=hb[alt[k]]
    zahl={}
    for k,_ in D: zahl[k]=zahl.get(k,0)+1
    print(len(D),'Sätze',len(KL),'Klassen',flush=True)
    opt=torch.optim.AdamW([{'params':[p for p in m.e.parameters() if p.requires_grad],'lr':6e-5 if DIM==768 else 1e-4},{'params':m.h.parameters(),'lr':3e-3}],weight_decay=.01); B=64; T=EP*(len(D)//B+1); sch=torch.optim.lr_scheduler.LambdaLR(opt,lambda i:min((i+1)/300,max(.02,1-i/T))); i=0; t0=time.time(); AB=0
    if os.path.exists(AUS+'.zw'):   # reprise : mêmes graines, même ordre ; les pas déjà faits sont sautés
        o=torch.load(AUS+'.zw',weights_only=True); assert o['kl']==KL; m.load_state_dict(o['m'],strict=False); AB=o['i']; print('reprise au pas',AB,flush=True)
    for ep in range(EP):
        I=list(range(len(D))); random.shuffle(I); I=[x for a in range(0,len(I),B*40) for x in sorted(I[a:a+B*40],key=lambda j:len(D[j][1]))]; Bs=[I[a:a+B] for a in range(0,len(I),B)]; random.shuffle(Bs); su=0
        for J in Bs:
            if i<AB: i+=1; sch.step(); continue
            y=torch.tensor([nr[D[j][0]] for j in J]); h=torch.stack([HM if HM[k] and (KL[k]!='nix' or random.random()<.5) else HB for k in y.tolist()])
            with torch.autocast('cpu',torch.bfloat16): z=m(bt([st(D[j][1]) for j in J]),h)
            lp=F.log_softmax(z.float(),1); zi=Zw[y]; zi=zi/zi.sum(1,keepdim=True); hh=h.float(); q=.95*(.7*F.one_hot(y,len(KL)).float()+.3*zi)*hh+.05*hh/hh.sum(1,keepdim=True); w=torch.tensor([min(1,math.sqrt(30/zahl[D[j][0]])) for j in J])
            l=-((q*lp.masked_fill(~h,0)).sum(1)*w).mean(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(),1); opt.step(); opt.zero_grad(set_to_none=True); sch.step(); i+=1; su+=l.item()
            if i%300==0: torch.save({'m':{k:v for k,v in m.state_dict().items() if 'word_embeddings' not in k},'kl':KL,'i':i},AUS+'.zw')
            if i%100==0: print(i,'/',T,f'{su/((i-1)%len(Bs)+1):.3f} {time.time()-t0:.0f}s',flush=True)
        [messen(m,f'Runde {ep+1} {q}',v) for q,v in EV.items()]; torch.save({'m':{k:v for k,v in m.state_dict().items() if 'word_embeddings' not in k},'kl':KL},AUS); torch.save({'m':{k:v for k,v in m.state_dict().items() if 'word_embeddings' not in k},'kl':KL,'i':i},AUS+'.zw')
