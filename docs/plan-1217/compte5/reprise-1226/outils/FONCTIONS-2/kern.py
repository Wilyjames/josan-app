import json,wave,sys
from vosk import Model,KaldiRecognizer,SetLogLevel
SetLogLevel(-1); m=Model("vosk-model-small-de-0.15"); K=[l.strip().split(": ") for l in open('kern.txt')]; I={k:v.split("|") for k,v in K}; Z={}
key="krank getankt beleg schaden spaet schicht urlaub material unfall nichtkommen kleidung vorschuss".split()
def lauf(d,L):
    r=KaldiRecognizer(m,16000,json.dumps(L,ensure_ascii=False)) if L else KaldiRecognizer(m,16000); r.SetWords(True); r.AcceptWaveform(d); x=json.loads(r.FinalResult()); q=x.get("result",[]); return x["text"], (sum(y["conf"] for y in q)/len(q) if q else 0)
wo={s:k for k,v in I.items() for s in v}
def finde(t):
    for s in sorted(wo,key=len,reverse=True):
        if s in t: return s
    return None
aus={}
for w in sys.argv[1]:
    S=[l.strip() for l in open(f'ma{w}.txt')]
    for a in 'abkpqrw':
        e=z=0; miss=[]
        for i,s in enumerate(S):
            f=wave.open(f'wavma{w}/{a}{i:03d}.wav'); d=f.readframes(f.getnframes()); frei,cf=lauf(d,None); t1,c1=lauf(d,list(wo)); k1=wo.get(finde(t1)); t2,c2=lauf(d,[s2 for s2 in wo if wo[s2]!=k1]); k2=wo.get(finde(t2)); aus[w+a+str(i)]=dict(satz=s,frei=frei,cf=cf,t1=t1,c1=c1,t2=t2,c2=c2,k1=k1,k2=k2)
            if w!='C': e+=k1==key[i]; z+=k1!=key[i] and k2==key[i]; 
            if w=='C' or k1!=key[i]: miss.append(f"{s} | {frei} {cf:.2f} | {t1} {c1:.2f} | {t2} {c2:.2f}")
        print(w,a,'eins',e,'zwei',e+z,'/',len(S)); [print('     ',x) for x in miss]
json.dump(aus,open(f'kern-{sys.argv[1]}.json','w'),ensure_ascii=False)
