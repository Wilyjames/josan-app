# python nur-a.py <liste> <wavdir> <roh> <aus>
import wave,json,sys,time
from vosk import Model,KaldiRecognizer,SetLogLevel
SetLogLevel(-1); m=Model("vosk-model-small-de-0.15"); G=json.dumps(json.load(open(sys.argv[1]))+["[unk]"],ensure_ascii=False); R=json.load(open(sys.argv[3])); aus={}; t=time.time()
for k,v in R.items():
    w=wave.open(f"{sys.argv[2]}/{k}.wav"); d=w.readframes(w.getnframes()); r=KaldiRecognizer(m,16000,G); r.SetWords(True); r.AcceptWaveform(d); x=json.loads(r.FinalResult()); aus[k]={"r":v["woerter"],"a":[[q["word"],round(q["conf"],2),q["start"],q["end"]] for q in x.get("result",[])]}
json.dump(aus,open(sys.argv[4],"w"),ensure_ascii=False); print(sys.argv[4],round((time.time()-t)/len(R),3),"s/phrase")
