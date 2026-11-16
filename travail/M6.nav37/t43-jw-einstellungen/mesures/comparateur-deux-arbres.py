import json,io,re,sys
IGN={'vignette','bild','datei','ms','dauer','zeit','basis','cleWert','tag','cle'}
PORT=re.compile(r'localhost:\d+')
def norm(x):
  if isinstance(x,str): return PORT.sub('localhost:PORT',x)
  if isinstance(x,dict): return {k:norm(v) for k,v in x.items() if k not in IGN}
  if isinstance(x,list): return [norm(v) for v in x]
  return x
def diff(a,b,ch=''):
  r=[]
  if type(a)!=type(b): return [(ch,a,b)]
  if isinstance(a,dict):
    for k in sorted(set(a)|set(b)): r+=diff(a.get(k),b.get(k),ch+'.'+str(k))
  elif isinstance(a,list):
    if len(a)!=len(b): return [(ch+'.len',len(a),len(b))]
    for i,(x,y) in enumerate(zip(a,b)): r+=diff(x,y,ch+'[%d]'%i)
  elif a!=b: r.append((ch,a,b))
  return r
def lire(p):
  t=io.open(p,encoding='utf-8').read(); i=t.rindex('ERGEBNIS ')
  d=json.loads(t[i+9:].strip().split('\n')[0]); o={}
  for s in d['saetze']:
    for l in s.get('laeufe',[]): o[l.get('tag')]=norm(l)
  return o
# argv: base-p1 base-p2 autre-p1 autre-p2
b1,b2,a1,a2=[lire(x) for x in sys.argv[1:5]]
bruit=set()
for src,dst in ((b1,b2),(a1,a2)):
  for k in set(src)&set(dst):
    for c,_,_ in diff(src[k],dst[k]): bruit.add(re.sub(r'\[\d+\]','[*]',c))
print("## BRUIT (les deux arbres, passe 1 -> passe 2) :",len(bruit)); 
for c in sorted(bruit): print("   ",c)
print()
print("## ECART ARBRE A -> ARBRE B, hors bruit, exige dans les DEUX passes")
tot=0
for k in sorted(set(b1)&set(a1)):
  d1=[(c,x,y) for c,x,y in diff(b1[k],a1[k]) if re.sub(r'\[\d+\]','[*]',c) not in bruit]
  d2=[(c,x,y) for c,x,y in diff(b2.get(k,{}),a2.get(k,{})) if re.sub(r'\[\d+\]','[*]',c) not in bruit] if k in b2 and k in a2 else None
  s1={(c,repr(x),repr(y)) for c,x,y in d1}; s2={(c,repr(x),repr(y)) for c,x,y in (d2 or [])}
  stable = s1 & s2
  tot+=len(stable)
  print("  %-44s p1=%d p2=%d stables=%d" % (k,len(d1),len(d2 or []),len(stable)))
  for c,x,y in sorted(stable): print("        ",c,":",x[:70],"->",y[:70])
print("TOTAL ecarts stables hors bruit:",tot)
