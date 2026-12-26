# bruit de chantier CONTINU (0,5 s avant, 5 s après la phrase) ou voix rapide ; écrit wavma/<lettre>NNN.wav et textes turbo dans txma.json (son coupé 0,7 s après la voix)
import wave,os,subprocess,json,numpy as np,sys,sherpa_onnx
S=[l.strip() for l in open('ma36.txt')]; os.makedirs('raw',exist_ok=True)
from piper import PiperVoice
V={'c':'de_DE-thorsten-medium','d':'de_DE-kerstin-low'}; P={k:PiperVoice.load(f'stimmen/{v}.onnx') for k,v in V.items()}
def les(f): w=wave.open(f); assert w.getframerate()==16000; return np.frombuffer(w.readframes(w.getnframes()),'int16').astype(float)
def schreib(f,y): o=wave.open(f,'wb'); o.setnchannels(1); o.setsampwidth(2); o.setframerate(16000); o.writeframes(np.clip(y,-32000,32000).astype('int16').tobytes()); o.close()
for k,v in P.items():
    for i,s in enumerate(S):
        with wave.open('raw/t.wav','wb') as w: v.synthesize_wav(s,w)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i','raw/t.wav','-ar','16000','-ac','1',f'wavma/{k}{i:03d}.wav'],check=True)
rng=np.random.default_rng(11)
def laerm(n):
    t=np.arange(n)/16000; r=np.cumsum(rng.normal(size=n)); r-=np.convolve(r,np.ones(800)/800,'same'); r/=r.std()
    m=sum(np.sin(2*np.pi*k*47*t+rng.random()*6)/k for k in range(1,9)); m*=1+.3*np.sin(2*np.pi*3*t); m/=m.std(); h=np.zeros(n)
    for s in np.arange(rng.random()*.5,n/16000,.62):
        i=int(s*16000); l=min(1600,n-i); h[i:i+l]+=rng.normal(size=l)*np.exp(-np.arange(l)/220)*6
    return r+m+h+np.sin(2*np.pi*1100*t)*((t%1.1)<.45)*.7+rng.normal(size=n)*.3
R=sherpa_onnx.OfflineRecognizer.from_whisper(encoder='turbo/turbo-encoder.int8.onnx',decoder='turbo/turbo-decoder.int8.onnx',tokens='turbo/turbo-tokens.txt',language='de',num_threads=4)
T=json.load(open('txma.json'))
def hoer(y): st=R.create_stream(); st.accept_waveform(16000,np.concatenate([y.astype(np.float32)/32768,np.zeros(8000,np.float32)])); R.decode_stream(st); return st.result.text.strip()
J=[('c','c',None,1),('d','d',None,1),('1','c',5,1),('2','k',5,1),('3','p',5,1),('4','a',5,1),('5','c',0,1),('6','k',0,1),('8','c',None,1.4),('9','d',None,1.4),('f','k',None,1.4),('g','p',None,1.4),('h','c',None,1.7)]
for neu,alt,db,sp in J:
    for i,s in enumerate(S):
        if neu!=alt:
            if sp!=1: subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'wavma/{alt}{i:03d}.wav','-af',f'atempo={sp}','-ar','16000','-ac','1',f'wavma/{neu}{i:03d}.wav'],check=True)
            else:
                x=les(f'wavma/{alt}{i:03d}.wav'); l=x[np.abs(x)>500]; pe=np.sqrt((l**2).mean()); y=np.concatenate([np.zeros(8000),x,np.zeros(80000)]); g=laerm(len(y)); g*=pe/10**(db/20)/np.sqrt((g**2).mean()); y=y+g; y*=min(1,30000/np.abs(y).max()); schreib(f'wavma/{neu}{i:03d}.wav',y)
        y=les(f'wavma/{neu}{i:03d}.wav'); y=y[:len(y)-80000+11200] if db is not None else y
        T[f'{neu}{i:03d}']={'satz':s,'text':hoer(y),'lang':'de'}
    json.dump(T,open('txma.json','w'),ensure_ascii=False,indent=0); n=lambda s:''.join(c for c in s.lower() if c.isalnum()); print(neu,db,sp,'serveur mot à mot',sum(n(T[f'{neu}{i:03d}']['text'])==n(S[i]) for i in range(36)),'/36',flush=True)
