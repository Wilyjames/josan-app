# nur Lärm : was schreibt das Modell mit und ohne Hilfetext ? (unter -1 wird verworfen)
import re,json,numpy as np,hilfe3 as h
q=open('laut2.py').read(); rng=np.random.default_rng(5); exec(q[q.index('def laerm'):q.index('R=sherpa')]); HI=json.load(open('hilfe-jetzt.json'))['jetzt']
for i in range(18):
    n=int(16000*[2,3,5][i%3]); t=np.arange(n)/16000; art=i%6; y=laerm(n) if art<2 else rng.normal(size=n) if art==2 else np.cumsum(rng.normal(size=n))*.02 if art==3 else sum(np.sin(2*np.pi*k*90*t)/k for k in range(1,12))*(1+np.sin(2*np.pi*4*t)) if art==4 else laerm(n)*((t%1.6)<.8)+rng.normal(size=n)*.05
    y=y-y.mean(); y*=[.02,.08,.2][(i//6)%3]/np.sqrt((y**2).mean()); y=np.clip(y,-1,1); ck,cv=h.E.run(None,{'mel':h.mel(y)}); a=h.dec(ck,cv,HI); b=h.dec(ck,cv,'') ; print(i,art,'mit: %s %.2f | ohne: %s %.2f'%(*a,*b),flush=True)
