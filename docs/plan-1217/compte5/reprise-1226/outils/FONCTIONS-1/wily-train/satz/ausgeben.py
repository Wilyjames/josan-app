# ausgeben.py lager modell.pt ziel.bin : poids en 8 bits, une échelle par ligne, dans l'ordre que lit satzleser.c ; ziel.json : classes et morceaux de mots
import sys,json,struct,numpy as np,torch
LA,PT,ZI=sys.argv[1:4]; o=torch.load(PT,weights_only=True); m={k:v.float().numpy() for k,v in o['m'].items()}; pad=lambda b:b+b'\0'*(-len(b)%16); fl=lambda a:pad(a.astype('<f4').tobytes())
def mat(a):
    s=np.maximum(np.abs(a).max(1),1e-9)/127; q=np.round(a/s[:,None]).astype(np.int8); c=(a.shape[1]+15)//16*16; q=np.pad(q,((0,0),(0,c-a.shape[1]))); return fl(s)+pad(q.tobytes())
ln=lambda p:fl(np.concatenate([m[p+'.weight'],m[p+'.bias']])); L=len(o['sch']); D=m['w.weight'].shape[1]; F=m['L.0.intermediate.dense.weight'].shape[0]
b=pad(struct.pack('<8i',0x31534c57,L,D,F,12,len(m['w.weight']),64,len(o['kl'])))+mat(m['w.weight'])+mat(m['p.weight'])+ln('n')
for l in range(L):
    p=f'L.{l}.'
    for n in('attention.self.query','attention.self.key','attention.self.value','attention.output.dense'): b+=mat(m[p+n+'.weight'])+fl(m[p+n+'.bias'])
    b+=ln(p+'attention.output.LayerNorm')+mat(m[p+'intermediate.dense.weight'])+fl(m[p+'intermediate.dense.bias'])+mat(m[p+'output.dense.weight'])+fl(m[p+'output.dense.bias'])+ln(p+'output.LayerNorm')
b+=mat(m['h.weight'])+fl(m['h.bias']); open(ZI,'wb').write(b); s=json.load(open(LA+'/stuecke.json')); json.dump({'klassen':o['kl'],**s},open(ZI[:-4]+'.json','w'),ensure_ascii=False,separators=(',',':')); print(round(len(b)/1e6,2),'Mo')
