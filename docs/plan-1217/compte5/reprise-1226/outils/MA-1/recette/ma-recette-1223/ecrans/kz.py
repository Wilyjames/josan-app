# listes raccourcies : la même sorte de ligne, comptée avant et aujourd'hui ; et les boutons « Alle zeigen » nouveaux
import json,re,sys
from collections import Counter
w,b=sys.argv[1:3]; only=''
n=lambda t: re.sub(r'\s+',' ',re.sub(r'\d+([.,:]\d+)*','#',t)).strip().lower()
def L(x): return {r['name']:r for r in map(json.loads,open(f'of-{x}/{w}-{b}-schirme.jsonl'))}
A,J=L('alt'),L(sys.argv[3] if len(sys.argv)>3 else 'jet'); W=re.compile(r'(alle|weitere|mehr|noch).{0,25}(zeigen|anzeigen|ansehen|\d)|\(\d+\)$|^\+ ?\d+|weitere',re.I)
for k,a in A.items():
  j=J.get(k)
  if not j: continue
  ca,cj=Counter(n(z[1]) for z in a['z'] if len(z[1])>2),Counter(n(z[1]) for z in j['z'] if len(z[1])>2)
  la=len([l for l in a['text'].split('\n') if l.strip()]); lj=len([l for l in j['text'].split('\n') if l.strip()])
  neu=[z[1][:50] for z in j['z'] if z[0]=='B' and W.search(z[1]) and n(z[1]) not in ca]
  weg=[f"{m[:34]} {c}→{cj[m]}" for m,c in ca.most_common() if c>=5 and cj[m]<c*.6]
  if weg or neu or lj<la*.6: print('##',k,f"lignes {la}→{lj}",'| MOINS:',' ; '.join(weg[:7]),'| NEUF:',' ; '.join(list(dict.fromkeys(neu))[:6]))
