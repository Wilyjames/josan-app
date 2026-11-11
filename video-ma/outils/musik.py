# Fond sonore généré (nappe douce, accords lents) — aucune source tierce.
import numpy as np, wave
sr=44100; bar=6.0; prog=[[220.0,261.63,329.63,392.0],[174.61,220.0,261.63,329.63],[130.81,196.0,261.63,329.63],[196.0,246.94,293.66,392.0]]
n=int(sr*bar*len(prog)); out=np.zeros((n,2)); rng=np.random.default_rng(3)
for i,ch in enumerate(prog):
    L=int(sr*(bar+2.0)); t=np.arange(L)/sr
    env=np.clip(t/2.0,0,1)*np.clip((bar+2.0-t)/2.0,0,1); env=np.sin(env*np.pi/2)**2
    for j,f in enumerate(ch):
        for det,pan in ((-0.25,0.3),(0.25,0.7)):
            ff=f*(2**(det/120)); ph=rng.uniform(0,6.28)
            w=np.sin(2*np.pi*ff*t+ph)+0.25*np.sin(2*np.pi*2*ff*t+ph)*np.exp(-t/3)+0.5*np.sin(2*np.pi*ff/2*t+ph)
            w*=env*(0.9+0.1*np.sin(2*np.pi*0.13*t+j))/(1+j*0.25)
            st=int(sr*bar*i); idx=(st+np.arange(L))%n
            out[idx,0]+=w*(1-pan); out[idx,1]+=w*pan
out/=np.abs(out).max(); out*=0.5
w=wave.open("musik.wav","wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype("<i2").tobytes()); w.close()
