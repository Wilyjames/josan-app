import json,sys
from collections import defaultdict
A=defaultdict(lambda:[0,0,0,0])
for f in sys.argv[1:]:
  try: d=json.loads(open(f).read())
  except Exception as e: print(f,'?',open(f).read()[:200]); continue
  r=d['r']; lg=r.pop('lg'); print(f,r,d['leer']['fps'],d['leer']['max'],d['wechsel'],d['planAnteil'],[x[0] for x in d['stadt'][:5]])
  for x in sorted(lg,key=lambda x:-x['d'])[:3]: print('   ',x['d'],'st',x['st'],'rs',x['rs'],[s[:5] for s in x['s']][:5])
  for x in lg:
    for s in x['s']:
      a=A[(s[0],s[1],s[2])]; a[0]+=1;a[1]+=s[3];a[2]=max(a[2],s[3]);a[3]+=s[4]
for k,v in sorted(A.items(),key=lambda q:-q[1][1])[:16]: print(k,'n%d sum%d max%d forced%d'%tuple(v))
