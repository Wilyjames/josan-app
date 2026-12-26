# Bruit de chantier : texte du serveur (Whisper turbo hors ligne, aide actuelle) avec le son brut et trois nettoyages. python3 laerm4.py <aus.json> <WD:lettre:satzdatei:n> ...
import re,sys,json,wave,time,numpy as np
import hilfe3 as h
q=open('laut2.py').read(); rng=np.random.default_rng(11); exec(q[q.index('def laerm'):q.index('R=sherpa')])
N=512; HP=128; W=np.sqrt(np.hanning(N+1)[:-1])
def hoch(x,f=150):
    F=np.fft.rfft(x); k=np.fft.rfftfreq(len(x),1/16000); return np.fft.irfft(F*(k**4/(k**4+f**4)),len(x))
def spek(x,stark=1.5,boden=0.15):
    p=np.pad(x,N); fr=np.lib.stride_tricks.sliding_window_view(p,N)[::HP]*W; F=np.fft.rfft(fr,axis=1); P=np.abs(F)**2
    k=np.ones(9)/9; G=np.apply_along_axis(lambda v:np.convolve(v,k,'same'),0,P); R=np.quantile(G,.25,axis=0)*1.3
    g=np.maximum(boden,np.sqrt(np.maximum(0,1-stark*R/np.maximum(P*.3+G*.7,1e-12)))); Y=np.fft.irfft(F*g,axis=1)*W; y=np.zeros(len(p))
    for i in range(len(Y)): y[i*HP:i*HP+N]+=Y[i]
    return (y/(N/HP/2))[N:N+len(x)]
ART={'roh':lambda x:x,'hoch':hoch,'spek':spek,'mild':lambda x:.5*x+.5*spek(x)}
HI=json.load(open('hilfe-jetzt.json'))['jetzt']; aus=sys.argv[1]
try: A=json.load(open(aus))
except Exception: A={}
for j in sys.argv[2:]:
    wd,b,sz,n=j.split(':'); S=[l.strip() for l in open(sz)]
    for i in range(int(n)):
        w=wave.open(f'{wd}/{b}{i:03d}.wav'); x=np.frombuffer(w.readframes(1<<24),np.int16)/32768
        for db in (5,0):
            k=f'{wd}/{b}{i:03d}@{db}'; r=A.get(k,{'satz':S[i]}); l=x[np.abs(x)>.015]; pe=np.sqrt((l**2).mean())
            y=np.concatenate([np.zeros(8000),x,np.zeros(11200)]); rng=np.random.default_rng(1000*db+i+ord(b)); g=laerm(len(y)); g*=pe/10**(db/20)/np.sqrt((g**2).mean()); y=y+g; y*=min(1,.92/np.abs(y).max()); t0=time.time()
            for a,f in ART.items():
                if a in r: continue
                z=f(y); z=z*min(1,.92/np.abs(z).max()); ck,cv=h.E.run(None,{'mel':h.mel(z)}); r[a],r['lp_'+a]=h.dec(ck,cv,HI)
            A[k]=r; json.dump(A,open(aus,'w'),ensure_ascii=False,indent=0); print(k,r['satz'],'|',' | '.join(f'{a}: {r[a]} {r["lp_"+a]:.1f}' for a in ART),round(time.time()-t0),flush=True)
