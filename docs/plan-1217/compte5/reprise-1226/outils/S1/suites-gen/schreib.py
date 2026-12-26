# python3 schreib.py teil korrektur rien [autozahl] : schreibt fs/<teil>.tsv
import json,sys,re,random,hashlib
S='/tmp/claude-0/s/227335531031/scratchpad'; F=S+'/fs/'
teil,kl,kor,rien,ziel,n_auto=sys.argv[1:7]; n_auto=int(n_auto)
A=json.load(open(F+teil+'.json')); L=[l.rstrip('\n').split('\t') for l in open(F+kl)]
K={}; bek=set(open(S+'/kl/alle.txt').read().split())
kd={}
for l in open(F+kor):
  a,b=l.strip().split('|'); assert b=='-' or b in bek,b
  for n in a.split(): kd[int(n)]=b
for i,z in enumerate(L,1): K[(z[0],z[1])]=kd.get(i,z[2].split(' ')[0])
aus=[(a[2],K[(a[2],a[3])],a[3],a[4],a[5],a[6],a[7]) for a in A]
vor={}
for a in A: vor.setdefault(a[2],[]).append(a[3])
for l in open(F+rien):
  p,v,s=l.rstrip('\n').split('|')
  k=K.get((p,v)); assert k,(p,v)
  aus.append((p,k,v,s,'nichts','',s))
if n_auto:
  # bekannte Einzelsätze, die ohne den Satz davor ganz sind
  sp=set()
  for f in ('kontrolle','fremd','z0-halt'):
    sp|=set(re.findall(r'"([^"]{6,})"',open(S+'/kl/'+f+'.json').read()))
  nein=re.compile(r'\b(das|die|der|den|dem|ihn|ihm|ihr|er|sie|es|da|dort|davon|dafür|dazu|denen|dann|und|nein|doch|ja|auch|so|hier|dieser|diese|diesen|welche davon|wieder|andere[rn]?)\b',re.I)
  R=random.Random(1226); C={}
  for l in open(S+'/bus/docs/plan-1217/compte5/reprise-1226/outils/S1/einzelsaetze/alle7.txt'):
    if '|' not in l: continue
    p,s=l.rstrip('\n').split('|',1)
    if s in sp or len(s.split())<5 or '>>' in s or nein.search(s): continue
    C.setdefault(p,[]).append(s)
  P=[p for p in vor if p in C]; done=0; ges=set()
  while done<n_auto:
    p=R.choice(P); s=R.choice(C[p]); v=R.choice(vor[p])
    if s in ges: continue
    ges.add(s); aus.append((p,K[(p,v)],v,s,'nichts','',s)); done+=1
aus=list(dict.fromkeys(aus))
open(F+ziel,'w').write('\n'.join('\t'.join(z) for z in aus)+'\n')
from collections import Counter
print(len(aus),Counter(z[4] for z in aus),'ohne Klasse',sum(z[1]=='-' for z in aus)); assert all(len(z)==7 for z in aus)
