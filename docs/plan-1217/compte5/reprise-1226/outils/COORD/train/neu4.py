import re,json,sys
S='/tmp/claude-0/s/982755148180/scratchpad/train/ml/'; E=sys.argv[1]
n=lambda s:' '.join(re.findall(r'\w+',s.lower()))
P0=json.load(open(S+'pruef.json'));P1=json.load(open(S+'pruef-z0.json'))
g=lambda d:d['s'] if isinstance(d,dict) else (d[2] if len(d)>2 else d[0])
weg={n(g(d)) for d in P0}|{n(g(d)) for d in P1}
L=[l.rstrip('\n') for l in open(S+'l3.tsv')];kl={l.split('\t')[0] for l in L};seh={(l.split('\t')[0],n(l.split('\t')[2])) for l in L if l.count('\t')>1}
neu=[];raus=0;unb={}
for f in('SAETZE-A1-1226','SAETZE-Z2-1226','SAETZE-Z2-1226b'):
  for l in open(f'{E}/{f}.tsv'):
    t=l.rstrip('\n').split('\t')
    if len(t)<3: continue
    if n(t[2]) in weg: raus+=1; continue
    if t[0] not in kl: unb[t[0]]=unb.get(t[0],0)+1
    if (t[0],n(t[2])) not in seh: seh.add((t[0],n(t[2])));neu.append('\t'.join(t[:3]))
open(S+'l4.tsv','w').write('\n'.join(L+neu)+'\n');print('neu',len(neu),'Prüfsätze raus',raus,'unbekannte Klassen',unb, 'gesamt',len(L)+len(neu))
