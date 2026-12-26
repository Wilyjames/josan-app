# satz.py viel.tsv saetze.tsv lager ziel.pt tours : le petit lecteur de phrases apprend du maître. SCHICHTEN=0,4,9 ; reprend à ziel.pt.zw
import sys,os,json,re,random,math,time,torch,torch.nn as nn,torch.nn.functional as F
from tokenizers import Tokenizer; from transformers import AutoModel
VI,SA,LA,ZI,EP=sys.argv[1:6]; EP=float(EP); torch.manual_seed(7); random.seed(7); torch.set_num_threads(int(os.environ.get('FAEDEN','4'))); SCH=[int(x) for x in os.environ.get('SCHICHTEN','0,5,10').split(',')]
tok=Tokenizer.from_file(LA+'/tokenizer.json'); ids=json.load(open(LA+'/ids.json')); norm=lambda s:' '.join(re.findall(r'\w+',s.lower())); ma=lambda k:bool(re.match(r'(?:ma[-_]|wetter$)',k))
Z=[l.rstrip('\n').split('\t') for l in open(SA)]; KL=sorted({z[0] for z in Z}); nr={k:i for i,k in enumerate(KL)}; un={k.replace(' ','_'):i for k,i in nr.items()}
HM=torch.tensor([ma(k) or k=='nix' for k in KL]); HB=torch.tensor([not ma(k) for k in KL]); hart={}
for k,_,s in Z: hart.setdefault((norm(s),ma(k)),nr[k])
GL=[g.split(',') for g in re.search(r'`(.*?)`',open('../e/src/lib/assistent/trainiert/gleich1225.js').read(),re.S).group(1).strip().split('\n')]; Zw=torch.eye(len(KL))
for g in GL:
    i=[nr[x] for x in g if x in nr]
    for a in i:
        for b in i: Zw[a,b]=1
X=[]
for l in open(VI):
    t=l.rstrip('\n').split('\t'); w=[(un[a],float(b)) for a,b in (x.rsplit(' ',1) for x in t[2:]) if a in un]
    if w: X.append((t[0].lower(),t[1]=='ma',w,hart.get((norm(t[0]),t[1]=='ma'),-1)))
class M(nn.Module):
    def __init__(s):
        super().__init__(); e=AutoModel.from_pretrained('../hf/e5s'); s.w=nn.Embedding(len(ids),384); s.p=nn.Embedding(64,384)
        with torch.no_grad(): s.w.weight.copy_(e.embeddings.word_embeddings.weight[ids]); s.p.weight.copy_(e.embeddings.position_embeddings.weight[:64]+e.embeddings.token_type_embeddings.weight[0])
        s.n=e.embeddings.LayerNorm; s.L=nn.ModuleList([e.encoder.layer[i] for i in SCH]); s.h=nn.Linear(384,len(KL)); s.d=nn.Dropout(.1)
    def forward(s,i,m,haus):
        x=s.d(s.n(s.w(i)+s.p(torch.arange(i.shape[1])))); a=(1-m[:,None,None,:].float())*-1e4
        for l in s.L: 
            x=l(x,a); x=x[0] if isinstance(x,tuple) else x
        v=(x*m[...,None]).sum(1)/m.sum(1,keepdim=True); return s.h(s.d(F.normalize(v.float(),dim=1)*20)).masked_fill(~haus,-1e4)
def bt(S):
    E=[e.ids[:62] or [3] for e in tok.encode_batch(S,add_special_tokens=False)]; n=max(map(len,E)); return torch.tensor([e+[1]*(n-len(e)) for e in E]),torch.tensor([[1]*len(e)+[0]*(n-len(e)) for e in E])
def messen(m,name):
    m.eval(); P=[e for e in json.load(open('../ml/pruef.json')) if e['k']!='-']; A={}
    with torch.no_grad():
        for a in range(0,len(P),128):
            J=P[a:a+128]; i,k=bt([e['s'].lower() for e in J]); p=F.softmax(m(i,k,torch.stack([HM if e['ma'] else HB for e in J])),1)@Zw.T
            for e,q in zip(J,p):
                t=[]
                for j in q.argsort(descending=True)[:12].tolist():
                    if not any(Zw[j,u] for u in t): t.append(j)
                ok=[any(KL[j]==z or (z in nr and Zw[j,nr[z]]) for z in (e.get('o') or [e['k']])) for j in t[:3]]
                for u in(e['q'],'alles'):
                    x=A.setdefault(u,[0]*5); x[0]+=1; x[1]+=ok[0]; x[2]+=any(ok); s=bool(q[t[0]]>=.9); x[3]+=s; x[4]+=s and not ok[0]
    print(name,' '.join(f'{u} {100*x[1]/x[0]:.1f}/{100*x[2]/x[0]:.1f}' for u,x in sorted(A.items())),f"| ab 0.9: {100*A['alles'][3]/A['alles'][0]:.1f}% sûr, {100*A['alles'][4]/max(1,A['alles'][3]):.1f}% faux",flush=True); m.train()
if __name__=='__main__':
    m=M(); B=128; T=int(EP*(len(X)//B)); print(len(X),'phrases',len(KL),'classes',T,'pas',round(sum(p.numel() for p in m.parameters())/1e6,2),'M nombres',flush=True)
    opt=torch.optim.AdamW([{'params':[p for n,p in m.named_parameters() if not n.startswith('h.')],'lr':2e-4},{'params':m.h.parameters(),'lr':3e-3}],weight_decay=.01); sch=torch.optim.lr_scheduler.LambdaLR(opt,lambda i:min((i+1)/300,max(.02,1-i/T))); AB=0; t0=time.time(); su=0; i=0
    if os.path.exists(ZI+'.zw'): o=torch.load(ZI+'.zw',weights_only=True); m.load_state_dict(o['m']); opt.load_state_dict(o['o']); sch.load_state_dict(o['s']); AB=o['i']; print('reprise',AB,flush=True)
    ep=0
    while i<T:
        r=random.Random(100+ep); I=list(range(len(X))); r.shuffle(I); I=[x for a in range(0,len(I),B*50) for x in sorted(I[a:a+B*50],key=lambda j:len(X[j][0]))]; Bs=[I[a:a+B] for a in range(0,len(I)-B+1,B)]; r.shuffle(Bs); ep+=1
        for J in Bs:
            if i>=T: break
            if i<AB: i+=1; continue
            h=torch.stack([HM if X[j][1] else HB for j in J]); y=torch.zeros(len(J),len(KL))
            for n,j in enumerate(J):
                _,_,w,k=X[j]; g=.75 if k>=0 else 1
                for a,b in w: y[n,a]+=g*b
                if k>=0: y[n,k]+=1-g
            a,b=bt([X[j][0] for j in J])
            with torch.autocast('cpu',torch.bfloat16): z=m(a,b,h)
            l=-(y*F.log_softmax(z.float(),1).masked_fill(~h,0)).sum(1).mean(); l.backward(); nn.utils.clip_grad_norm_(m.parameters(),1); opt.step(); opt.zero_grad(set_to_none=True); sch.step(); i+=1; su+=l.item()
            if i%100==0: print(i,'/',T,f'{su/100:.3f} {time.time()-t0:.0f}s',flush=True); su=0
            if i%1000==0: messen(m,f'pas {i}'); torch.save({'m':m.state_dict(),'o':opt.state_dict(),'s':sch.state_dict(),'i':i},ZI+'.zw')
    messen(m,'fini'); torch.save({'m':m.state_dict(),'kl':KL,'sch':SCH},ZI)
