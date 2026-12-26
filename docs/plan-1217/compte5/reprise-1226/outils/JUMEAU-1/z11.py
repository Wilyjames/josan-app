import json
import sys
for f in sys.argv[1:]:
  try: d=json.loads(open(f).read())
  except Exception as e: print(f,'?',e); continue
  r=d['r']; lg=r.pop('lg'); r.pop('t0',0); g=d['figuren']; print(f,r,'leer',d['leer']['max'],'wechsel',d['wechsel'],d['planAnteil'],'\n   FIGUREN Proben',g['proben'],'lang',g['lang'],g.get('roh'))
  gm=d.get('gm')
  if gm:
    from collections import defaultdict
    A=defaultdict(list); print('   Fehler',[x[1] for x in gm if x[0]==0]); gm=[x for x in gm if x[0]]
    for i,(t,n) in enumerate(gm):
      e=gm[i+1][0] if i+1<len(gm) else t+4500
      A[n].append(max([x['d'] for x in lg if t-20<=x['t']<e] or [0]))
    for n,l in A.items(): print('   ',n,l)
    for x in sorted(lg,key=lambda x:-x['d'])[:10]:
      n=[m[1] for m in gm if m[0]<=x['t']+20][-1:]; print('     ',x['d'],n,'st',x['st'],'rs',x['rs'],[s[:5] for s in x['s']][:4])
