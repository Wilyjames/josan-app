import sys
import wave,subprocess,os,re,unicodedata,shutil,sys
import numpy as np
from piper import PiperVoice
T,OUT=sys.argv[1:3]; H=[l.strip() for l in open(T) if l.strip()]; os.makedirs(OUT,exist_ok=True)
V={"a":["fr_FR-siwis-medium"],"b":["fr_FR-upmc-medium"],"k":["tr_TR-dfki-medium"],"p":["pl_PL-gosia-medium"],"q":["pl_PL-darkman-medium"]}
V0={"a":["fr_FR-siwis-medium"],"b":["fr_FR-upmc-medium"],"k":["tr_TR-dfki-medium"],"p":["pl_PL-gosia-medium"],"q":["pl_PL-darkman-medium"],"r":["ar_JO-kareem-medium"]}
E={"a":(("ts","s"),("pf","f"),("x","ʁ"),("ɾ","ʁ"),("ɐ","ʁ"),("ɜ","œʁ"),("h",""),("ɪ","i"),("ʊ","u"),("ʏ","y"),("ŋ","n"),("ː",""),("ˌ",""),("ˈ",""),("ʔ","")),
 "t":(("ts","s"),("pf","f"),("ʃ","ʃ"),("ç","ʃ"),("x","h"),("ʁ","ɾ"),("r","ɾ"),("ɐ","ɾ"),("ɜ","eɾ"),("ʏ","y"),("ʊ","u"),("ɔ","o"),("ŋ","nɡ"),("ɛ","e"),("ə","e"),("ː",""),("ʔ","")),
 "p":(("pf","f"),("ç","x"),("h","x"),("ʁ","r"),("ɾ","r"),("ɐ","r"),("ɜ","ɛr"),("ʏ","u"),("y","u"),("øː","ɛ"),("ø","ɛ"),("œ","ɛ"),("ʊ","u"),("ɪ","i"),("ə","ɛ"),("ŋ","n"),("ː",""),("ʔ",""))}
for a,vs in V.items():
    vs=[PiperVoice.load(f"stimmen-x/{v}.onnx") for v in vs]; f=set()
    for v in vs: v.config.espeak_voice="de"
    E["m"]=(("ts","s"),("pf","f"),("p","b"),("ʁ","r"),("ɾ","r"),("ɐ","a"),("ɜ","er"),("ç","ʃ"),("ŋ","n"),("ʏ","i"),("yː","iː"),("y","i"),("øː","eː"),("ø","e"),("œ","e"),("ʔ","")); E["b"]=E["a"];E["k"]=E["t"];E["q"]=E["p"];E["r"]=E["w"]=(("ts","s"),("pf","f"),("p","b"),("v","f"),("ʁ","r"),("ɾ","r"),("ɐ","ar"),("ɜ","ir"),("ç","ʃ"),("ŋ","n"),("ʏ","u"),("yː","iː"),("y","u"),("øː","iː"),("ø","i"),("œ","i"),("ɡ","k"),("ɛ","i"),("eː","iː"),("ə","i"),("oː","uː"),("ɔ","u"),("ʔ",""),("ɪ","i"),("ʊ","u"))
    def um(s):
        t=unicodedata.normalize("NFC","".join(s)).replace("c\u0327","ç")
        for x,y in E[a]: t=t.replace(x,y)
        return re.sub(r"(\S*?)([aeiouyøœəɛɔ])([^aeiouyøœəɛɔ\s]*)(?=[\s,.?!]|$)",r"\1ˈ\2\3",t) if a in "ab" else t
    for i,s in enumerate(H):
        v=vs[i%len(vs)]; o=[]
        for p in v.phonemize(s):
            q=list(um(p)); f|={c for c in q if c not in v.config.phoneme_id_map}; x=v.phoneme_ids_to_audio(v.phonemes_to_ids([c for c in q if c in v.config.phoneme_id_map])); o.append(x[0] if isinstance(x,tuple) else x)
        d=(np.clip(np.concatenate(o),-1,1)*32767).astype("int16"); raw=f"{OUT}/r.wav"
        with wave.open(raw,"wb") as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(v.config.sample_rate); w.writeframes(d.tobytes())
        subprocess.run(["ffmpeg","-y","-loglevel","error","-i",raw,"-af","apad=pad_dur=0.4","-ar","16000","-ac","1",f"{OUT}/{a}{i:03d}.wav"],check=True)
    print(a,"fehlt",f)
os.remove(f"{OUT}/r.wav"); print(len(H))
