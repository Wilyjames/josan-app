import wave,json,glob,os,sys
from vosk import Model,KaldiRecognizer,SetLogLevel
SetLogLevel(-1); m=Model("vosk-model-small-de-0.15"); aus={}
for f in sorted(glob.glob(sys.argv[1]+"/[sn][0-9][0-9].wav")):
    w=wave.open(f); d=w.readframes(w.getnframes()); k=os.path.basename(f)[:3]; r=KaldiRecognizer(m,16000); r.SetWords(True); r.AcceptWaveform(d); x=json.loads(r.FinalResult())
    aus[k]={"text":x["text"],"woerter":[[q["word"],round(q["conf"],2),q["start"],q["end"]] for q in x.get("result",[])]}
json.dump(aus,open(sys.argv[2],"w"),ensure_ascii=False,indent=0)
