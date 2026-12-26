# paar.py <avant> <après> : réponses qui changent entre deux rejeux
import json,re,sys
S='/tmp/claude-0/s/123241729032/scratchpad/ex/'
def lad(n):
  d={}
  for l in open(S+n+'.jsonl'):
    x=json.loads(l); t=re.sub(r'\s+',' ',x.get('t') or str(x.get('fehler') or x)); t=t.split(' ☆ W ',1)[-1]; t=re.sub(r'\d\d:\d\d Falsch.*|\d\d:\d\d Oder meinst.*|, \d\d:\d\d Uhr','',t); d[x['id']]=(x['drole'],x['satz'],t)
  return d
a,b=lad(sys.argv[1]),lad(sys.argv[2]); g=0
for k in a:
  if k not in b: print('MANQUE',k); continue
  if a[k][2]==b[k][2]: g+=1; continue
  print(f"## {k} [{a[k][0]}] {a[k][1]}\n   − {a[k][2][:230]}\n   + {b[k][2][:230]}")
print('égales',g,'/',len(a),'neuf',len(b))
