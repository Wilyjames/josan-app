# die leeren Sätze noch einmal hören : ohne Hilfetext, langsamer, höher ausgesteuert
import json,wave,subprocess,numpy as np,hilfe3 as h
HI=json.load(open('hilfe-jetzt.json'))['jetzt']; KURZ='Wily, wer arbeitet morgen? Welches Auto hat er? Wann hat er Urlaub?'; A=json.load(open('hLeer.json'))
def lies(f): w=wave.open(f); return np.frombuffer(w.readframes(1<<24),np.int16)/32768
for k,v in A.items():
    f=f"{'wavNa' if k.endswith('hNa') else 'wavO'}/{k[:4]}.wav"; subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f,'-af','atempo=0.85','-ar','16000','-ac','1','lang.wav'],check=True)
    r={}; 
    for n,x,p in (('ohne',lies(f),''),('fragen',lies(f),KURZ),('langsam',lies('lang.wav'),HI)): ck,cv=h.E.run(None,{'mel':h.mel(x)}); r[n],r['lp_'+n]=h.dec(ck,cv,p)
    v.update(r); json.dump(A,open('hLeer2.json','w'),ensure_ascii=False); print(k,v['satz'],'|',' | '.join(f"{n}: {r[n]} {r['lp_'+n]:.2f}" for n in ('ohne','fragen','langsam')),flush=True)
