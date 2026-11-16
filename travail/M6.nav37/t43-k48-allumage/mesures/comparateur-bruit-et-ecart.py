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
p1=lire(sys.argv[1]); p2=lire(sys.argv[2])
# 1) le bruit : champs qui bougent d'une passe a l'autre, sur le MEME banc
bruit=set()
for k in set(p1)&set(p2):
  for c,x,y in diff(p1[k],p2[k]): bruit.add(re.sub(r'\[\d+\]','[*]',c))
print("## BRUIT MESURE (champs qui bougent passe 1 -> passe 2, meme arbre) :",len(bruit))
for c in sorted(bruit): print("   ",c)
# 2) l'ecart de la cle, hors bruit, exige identique dans les DEUX passes
print()
print("## ECART DE LA CLE (eteinte -> allumee), HORS BRUIT, et confirme dans les deux passes")
bancs=sorted({k[4:] for k in p1 if k.startswith('aus-')})
for b in bancs:
  for nom,d in (("passe 1",p1),("passe 2",p2)):
    a='aus-'+b; e='ein-'+b
    if a not in d or e not in d: print("  ",b,nom,"MANQUE"); continue
    ec=[(c,x,y) for c,x,y in diff(d[a],d[e]) if re.sub(r'\[\d+\]','[*]',c) not in bruit]
    print("  %-38s %s : %d ecart(s) hors bruit" % (b,nom,len(ec)))
    for c,x,y in ec: print("        ",c,":",repr(x)[:60],"->",repr(y)[:60])
