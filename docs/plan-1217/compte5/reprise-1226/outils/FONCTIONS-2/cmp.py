import sys,re,os,json,wave,time,numpy as np
import sherpa_onnx, vosk
vosk.SetLogLevel(-1)
def norm(t):
    t=t.lower().replace('ß','ss'); return re.sub(r'[^a-zäöü0-9 ]',' ',t).split()
def dist(a,b):
    d=list(range(len(b)+1))
    for i,x in enumerate(a,1):
        p=d[0]; d[0]=i
        for j,y in enumerate(b,1): p,d[j]=d[j],min(d[j]+1,d[j-1]+1,p+(x!=y))
    return d[-1]
def les(f):
    w=wave.open(f); r=w.getframerate(); x=np.frombuffer(w.readframes(w.getnframes()),dtype=np.int16); return x,r
N=sherpa_onnx.OfflineRecognizer.from_nemo_ctc(model='nemo/de/model.int8.onnx',tokens='nemo/de/tokens.txt',num_threads=1)
V=vosk.Model('vosk-model-small-de-0.15')
def nemo(x,r):
    s=N.create_stream(); s.accept_waveform(r,x.astype(np.float32)/32768); N.decode_stream(s); return s.result.text
def vk(x,r):
    k=vosk.KaldiRecognizer(V,r); k.AcceptWaveform(x.tobytes()); return json.loads(k.FinalResult())['text']
if __name__=='__main__':
  for spec in sys.argv[1:]:
    d,f=spec.split(':'); S=[l.strip() for l in open(f)]; tot={}
    for w in sorted(os.listdir(d)):
        m=re.match(r'([a-z]+)(\d+)\.wav',w)
        if not m or int(m[2])>=len(S): continue
        x,r=les(f'{d}/{w}'); ref=norm(S[int(m[2])]); g=m[1]
        for n,fn in (('vosk',vk),('nemo',nemo)):
            t=time.time(); h=fn(x,r); dt=time.time()-t; e=dist(ref,norm(h)); q=tot.setdefault((g,n),[0,0,0,0,0,0]); q[0]+=e;q[1]+=len(ref);q[2]+=e==0;q[3]+=1;q[4]+=dt;q[5]+=len(x)/r
            if n=='nemo' and e and os.environ.get('Z'): print('   ',w,S[int(m[2])],'→',h)
    for k,q in sorted(tot.items()): print(d,k,f'WER {100*q[0]/q[1]:.1f}%  ganz richtig {q[2]}/{q[3]}  RTF {q[4]/q[5]:.3f}',flush=True)
