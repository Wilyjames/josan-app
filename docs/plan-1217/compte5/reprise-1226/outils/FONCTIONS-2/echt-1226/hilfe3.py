# whisper turbo avec initial_prompt. python3 hilfe.py <aus.json> <lettres> <idx|-> ; textes d'aide dans '+os.environ["HI"]+' {nom: texte}
import onnxruntime as o,numpy as np,json,os,sys,base64,wave,time
opt=o.SessionOptions(); opt.intra_op_num_threads=2
E=o.InferenceSession('turbo/turbo-encoder.int8.onnx',opt); D=o.InferenceSession('turbo/turbo-decoder.int8.onnx',opt)
R={}; 
for l in open('turbo/turbo-tokens.txt'):
    l=l.rstrip('\n'); i=l.rfind(' '); k=l[:i]
    try: R[base64.b64decode(k)]=int(l[i+1:])
    except Exception: pass
INV={v:k for k,v in R.items()}
import re
def bpe(t):
    out=[]
    for w in re.findall(r" ?[^\W\d_]+| ?\d+| ?[^\w\s]+|\s+",t):
        p=[bytes([b]) for b in w.encode()]
        while len(p)>1:
            c=[(R.get(p[i]+p[i+1],1e9),i) for i in range(len(p)-1)]; r,i=min(c)
            if r==1e9: break
            p[i:i+2]=[p[i]+p[i+1]]
        out+=[R[x] for x in p]
    return out
def mels():
    f=lambda m: np.where(m<15,m*200/3,1000*np.exp((m-15)*np.log(6.4)/27)); hz=8000; mm=15+np.log(hz/1000)/(np.log(6.4)/27)
    p=f(np.linspace(0,mm,130)); fr=np.linspace(0,8000,201); W=np.zeros((128,201))
    for i in range(128):
        a,b,c=p[i:i+3]; W[i]=np.maximum(0,np.minimum((fr-a)/(b-a),(c-fr)/(c-b)))*2/(c-a)
    return W
W=mels(); H=np.hanning(401)[:-1]
def mel(x):
    x=np.concatenate([x,np.zeros(max(0,480000-len(x)))])[:480000]; x=np.pad(x,200,mode='reflect')
    F=np.lib.stride_tricks.sliding_window_view(x,400)[::160][:3000]*H; P=np.abs(np.fft.rfft(F,axis=1))**2
    m=np.log10(np.maximum(1e-10,P@W.T)).T; m=np.maximum(m,m.max()-8); return ((m+4)/4).astype(np.float32)[None]
def dec(ck,cv,hilfe,n=60):
    pre=([50362]+bpe(' '+hilfe)[-223:] if hilfe else [])+[50258,50261,50360,50364]
    K=np.zeros((4,1,448,1280),np.float32); V=K.copy(); off=0; tok=pre; aus=[]; lp=0
    for s in range(n):
        lo,K,V=D.run(None,{'tokens':np.array([tok],np.int64),'in_n_layer_self_k_cache':K,'in_n_layer_self_v_cache':V,'n_layer_cross_k':ck,'n_layer_cross_v':cv,'offset':np.array([off],np.int64)})
        off+=len(tok); z=lo[0,-1].astype(np.float64); z[50258:]=-1e9
        if s==0: z[220]=-1e9; z[50257]=-1e9
        i=int(z.argmax()); lp+=z[i]-np.log(np.exp(z-z.max()).sum())-z.max()
        if i==50257: break
        aus.append(i); tok=[i]
    return b''.join(INV.get(i,b'') for i in aus).decode('utf8','replace').strip(), lp/(len(aus)+1)
if __name__=='__main__':
    aus,arten,idx=sys.argv[1:4]; HI=json.load(open(os.environ["HI"])); WD=os.environ.get('WD','wavma'); N=int(os.environ.get('N','24')); T=json.load(open('txma.json')); SZ=[l.strip() for l in open(os.environ['SZ'])] if os.environ.get('SZ') else None; 
    print({k:len(bpe(' '+v)) for k,v in HI.items()},flush=True)
    try: A=json.load(open(aus))
    except Exception: A={}
    for a in arten:
        for i in (range(N) if idx=='-' else map(int,idx.split(','))):
            k=f'{a}{i:03d}'; t0=time.time(); w=wave.open(f'{WD}/{k}.wav'); assert w.getframerate()==16000
            x=np.frombuffer(w.readframes(1<<24),np.int16)/32768; r=A.get(k,{'satz':(SZ[i] if SZ else T[k]['satz'])}); neu=[h for h in HI if h not in r]
            if not neu: continue
            ck,cv=E.run(None,{'mel':mel(x)}); 
            for h in neu: r[h],r['lp_'+h]=dec(ck,cv,HI[h])
            A[k]=r; json.dump(A,open(aus,'w'),ensure_ascii=False,indent=0); print(k,r['satz'],'|',' | '.join(f'{h}: {r[h]} {r["lp_"+h]:.1f}' for h in HI),round(time.time()-t0),flush=True)
