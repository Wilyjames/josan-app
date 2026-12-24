import wave,json,time,sys,re
from vosk import Model,KaldiRecognizer,SetLogLevel
from norm import bericht,norm
SetLogLevel(0 if len(sys.argv)>1 else -1); m=Model("vosk-model-small-de-0.15"); S=[l.strip() for l in open("saetze.txt") if l.strip()]
alle=sorted({w for s in S for w in re.sub(r"[^a-zäöüß ]"," ",s.lower()).split()})
if len(sys.argv)>1:
    r=KaldiRecognizer(m,16000,json.dumps(["sandmark","testmann","musterfeld","brachfeld","probeheim","beispielhausen","enno","alba","musterstadt","testdorf","[unk]"])); sys.exit()
P=[]; t=time.time()
for art in ("s","n"):
    for i,s in enumerate(S):
        w=wave.open(f"wav/{art}{i:02d}.wav"); r=KaldiRecognizer(m,16000,json.dumps(alle+["[unk]"])); r.AcceptWaveform(w.readframes(w.getnframes())); P.append((art,s,json.loads(r.FinalResult())["text"].replace("[unk]","").strip()))
print(len(alle),"mots dans la liste"); bericht("vosk-liste-exacte",P,(time.time()-t)/len(P))
