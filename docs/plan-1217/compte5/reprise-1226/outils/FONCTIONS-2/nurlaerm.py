import re,json,numpy as np
q=open('laut2.py').read(); a=q.index('def les'); b=q.index('for k,v in P.items'); c=q.index('rng='); d=q.index('J=[')
import wave,sherpa_onnx
exec(q[a:b]); exec(q[c:d])
for i in range(8):
    y=laerm(16000*7); y*=[600,1500,3000,5000][i%4]/np.sqrt((y**2).mean())
    if i>=4: # par à-coups : le bruit s'arrête et reprend
        t=np.arange(len(y))/16000; y=y*((t%2.2)<1.3)+rng.normal(size=len(y))*20
    schreib(f'wavma/n{i:03d}.wav',y); T[f'n{i:03d}']={'satz':'','text':hoer(y),'lang':'de'}; print(i,T[f'n{i:03d}']['text'])
json.dump(T,open('txma.json','w'),ensure_ascii=False,indent=0)
