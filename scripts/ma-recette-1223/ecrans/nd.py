import json,sys,re
w,b=sys.argv[1:3]; only=sys.argv[3] if len(sys.argv)>3 else ''
def L(x): return {r['name']:r for r in map(json.loads,open(f'of-{x}/{w}-{b}-schirme.jsonl'))}
A,J=L('alt'),L('jet')
n=lambda t: re.sub(r'\s+',' ',re.sub(r'\d+([.,:]\d+)*','#',t)).strip(' ›▾▸⌄·').lower()
alles=' '.join(n(z[1]) for r in J.values() for z in r['z'])+' '.join(n(r['text']) for r in J.values())
for k,a in A.items():
  if only and only not in k: continue
  if k not in J: print('##',k,'PARTI');continue
  j=J[k]; jt=n(j['text']); js={n(z[1]) for z in j['z']}
  weg=[];tief=[];seen=set(); pos={}
  for z in j['z']: pos.setdefault(n(z[1]),z[2])
  for t,x,y in a['z']:
    m=n(x)
    if len(m)<3 or m in seen: continue
    seen.add(m)
    if m not in js and m not in jt: weg.append(f"{t}:{x[:60]}@{y}"+('' if m in alles else '!!'))
    elif t=='H' and m in pos and pos[m]-y>500: tief.append(f"{x[:40]} {y}→{pos[m]}")
  if weg or tief: print('##',k,a['h'],'→',j['h']); print('   WEG',len(weg),' | '.join(weg[:45])); 
  if tief: print('   TIEFER',' | '.join(tief[:12]))
