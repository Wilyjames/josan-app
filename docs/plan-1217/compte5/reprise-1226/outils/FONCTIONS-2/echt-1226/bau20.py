import re,wave,json,os,subprocess,unicodedata,numpy as np
from piper import PiperVoice
src=open('synthG.py').read(); i=src.index('E={'); j=src.index('for a,vs in V'); exec(src[i:j])
E["b"]=E["a"];E["k"]=E["t"];E["q"]=E["p"]; m=re.search(r'E\["r"\]=E\["w"\]=(\(\(.*?\)\))\n',src); E["r"]=eval(m[1])
lt=open('laut2.py').read(); a=lt.index('rng='); b=lt.index('R=sherpa'); exec(lt[a:b])
V={"c":"stimmen/de_DE-thorsten-medium","d":"stimmen/de_DE-kerstin-low","a":"stimmen-x/fr_FR-siwis-medium","b":"stimmen-x/fr_FR-upmc-medium","k":"stimmen-x/tr_TR-dfki-medium","p":"stimmen-x/pl_PL-gosia-medium","q":"stimmen-x/pl_PL-darkman-medium","r":"stimmen-x/ar_JO-kareem-medium"}
P={}; os.makedirs('w20',exist_ok=True); L=[]
def um(a,s):
    t=unicodedata.normalize("NFC","".join(s)).replace("c\u0327","ç")
    for x,y in E[a]: t=t.replace(x,y)
    return re.sub(r"(\S*?)([aeiouyøœəɛɔ])([^aeiouyøœəɛɔ\s]*)(?=[\s,.?!]|$)",r"\1ˈ\2\3",t) if a in "ab" else t
for n,z in enumerate(open('plan20.tsv')):
    k,db,s=z.rstrip('\n').split('\t')
    if k not in P:
        P[k]=PiperVoice.load(V[k]+'.onnx')
        if k not in 'cd': P[k].config.espeak_voice='de'
    v=P[k]; o=[]
    for p in v.phonemize(s):
        q=[c for c in (um(k,p) if k not in 'cd' else p) if c in v.config.phoneme_id_map]; x=v.phoneme_ids_to_audio(v.phonemes_to_ids(q)); o.append(x[0] if isinstance(x,tuple) else x)
    d=(np.clip(np.concatenate(o),-1,1)*32767).astype('int16')
    with wave.open('w20/t.wav','wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(v.config.sample_rate); w.writeframes(d.tobytes())
    f=f'w20/s{n:03d}.wav'; subprocess.run(['ffmpeg','-y','-loglevel','error','-i','w20/t.wav','-af','apad=pad_dur=0.4','-ar','16000','-ac','1',f],check=True)
    if int(db):
        w=wave.open(f); x=np.frombuffer(w.readframes(w.getnframes()),'int16').astype(float); l=x[np.abs(x)>500]; pe=np.sqrt((l**2).mean()); y=np.concatenate([np.zeros(8000),x,np.zeros(11200)]); g=laerm(len(y)); g*=pe/10**(int(db)/20)/np.sqrt((g**2).mean()); y=y+g; y*=min(1,30000/np.abs(y).max())
        with wave.open(f,'wb') as o2: o2.setnchannels(1); o2.setsampwidth(2); o2.setframerate(16000); o2.writeframes(y.astype('int16').tobytes())
    w=wave.open(f); L.append(dict(datei=f,stimme=V[k].split('/')[1],akzent=k not in 'cd',laerm=int(db),satz=s,s=round(w.getnframes()/16000,1)))
json.dump(L,open('w20/plan.json','w'),ensure_ascii=False,indent=0); print(*[f"{x['datei']} {x['stimme']} {x['laerm']} {x['s']} {x['satz']}" for x in L],sep='\n')
