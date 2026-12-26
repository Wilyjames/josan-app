# Sätze im Dauerlärm : 0,5 s vorher, 8 s nachher ; opt. Atempause von 1 s mitten im Satz. laermsatz.py AUS
import re,wave,sys,os,numpy as np
q=open('laut2.py').read(); exec(q[q.index('def laerm'):q.index('R=sherpa')]); os.makedirs(sys.argv[1],exist_ok=True)
for wd,b in (('wavT','c'),('wavMN','p')):
    for i in range(12):
        w=wave.open(f'{wd}/{b}{i:03d}.wav'); x=np.frombuffer(w.readframes(1<<24),np.int16)/32768; l=x[np.abs(x)>.015]; pe=np.sqrt((l**2).mean())
        for art,db in (('v',5),('w',0)):
            y=np.concatenate([np.zeros(8000),x,np.zeros(128000)]); rng=np.random.default_rng(i+db); g=laerm(len(y)); g*=pe/10**(db/20)/np.sqrt((g**2).mean()); y=y+g; y*=min(1,.92/np.abs(y).max()); y.astype(np.float32).tofile(f'{sys.argv[1]}/{b}{art}{i:03d}_{int(len(x)/16)+500}.f32')
