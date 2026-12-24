# fd.py <wer> <breite> : fenêtres d'avant qui ne s'ouvrent plus, et ce qui manque dedans
import json,sys,re,glob
w,b=sys.argv[1:3]
n=lambda t: re.sub(r'\s+',' ',re.sub(r'\d+([.,:]\d+)*','#',re.sub(r'[^\w\s.,:&/€-]','',t))).strip(' .-').lower()
def L(x):
  d={}
  for f in sorted(glob.glob(f'of-{x}/fk-{w}-{b}-?.jsonl')):
    for l in open(f):
      r=json.loads(l)
      if r.get('fehlt'): d[(r['s'],'_')]=r; continue
      d.setdefault((r['s'],n(r['m'])),r)
  return d
A,J=L('alt'),L('neu')
alles=' '.join(n(z[1]) for r in J.values() if r.get('f') for z in r['f']['z'])
schirm=' '.join(n(json.loads(l)['text']) for l in open(f'of-jet/{w}-{b}-schirme.jsonl'))
print(w,b,'fenêtres avant',sum(1 for r in A.values() if r.get('f')),'maintenant',sum(1 for r in J.values() if r.get('f')))
def erst(r): return n((r['f']['text'] or '')[:40])
for k,a in A.items():
  if not a.get('f'): 
    if a.get('ort') and k not in J: print('- lien',k[0],'|',a['t'][:50],'→',a['ort'],'' if n(a['t'])[:25] in schirm else '!!')
    continue
  j=J.get(k)
  if not j or not j.get('f'):
    c=[r for (s,m),r in J.items() if r.get('f') and s==k[0] and erst(r)[:18]==erst(a)[:18]]
    if c: j=c[0]
    else: print('##',k[0],'|',a['t'][:60],'| NE S\'OUVRE PLUS' if j else '| BOUTON PAS TROUVÉ', '' if erst(a)[:18] in alles else '!!','|',a['f']['text'][:70].replace('\n',' '),'|',(j or {}).get('ort','')); continue
  jt=n(j['f']['text']); js={n(z[1]) for z in j['f']['z']}; weg=[];seen=set()
  for t,x in a['f']['z']:
    m=n(x)
    if len(m)<3 or m in seen: continue
    seen.add(m)
    if m not in js and m not in jt: weg.append(f"{t}:{x[:60]}"+('' if m in alles else '!!'))
  if weg: print('##',k[0],'|',a['t'][:50],a['f']['h'],'→',j['f']['h'],'\n   WEG',len(weg),' | '.join(weg[:30]))
