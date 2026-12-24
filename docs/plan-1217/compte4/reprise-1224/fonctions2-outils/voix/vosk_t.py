import wave,json,time,sys
from vosk import Model,KaldiRecognizer,SetLogLevel
from norm import bericht
SetLogLevel(-1); m=Model("vosk-model-small-de-0.15"); S=[l.strip() for l in open(sys.argv[1]) if l.strip()]
P=[]; t=time.time()
for art in ("s","n"):
    for i,s in enumerate(S):
        w=wave.open(f"{sys.argv[2]}/{art}{i:02d}.wav"); r=KaldiRecognizer(m,16000); r.AcceptWaveform(w.readframes(w.getnframes())); P.append((art,s,json.loads(r.FinalResult())["text"]))
bericht("vosk-small-de-"+sys.argv[3],P,(time.time()-t)/len(P))
