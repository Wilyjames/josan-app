import json,sys,collections
d=json.load(open(sys.argv[1]));m=float(sys.argv[2]) if len(sys.argv)>2 else 2500
for w,L in d.items():
  L=[e for e in L if e['ph']=='auf'];s=set()
  print('##',w,len(L),round(sum(e['gz'] for e in L)/1024),'Ko gz | Worker',round(sum(e['gz'] for e in L if e['wk'])/1024),'| brut',round(sum(e['b'] for e in L)/1024))
  for e in sorted(L,key=lambda e:e['t']):
    if e['gz']>m: print(f"{e['t']/1000:6.1f}s {e['gz']/1024:6.1f} {e['b']//1024:6d} {'W' if e['wk'] else ' '}{'=' if e['h'] in s else ' '} {e['n'][:80]} {e['p'][:150]}")
    s.add(e['h'])
