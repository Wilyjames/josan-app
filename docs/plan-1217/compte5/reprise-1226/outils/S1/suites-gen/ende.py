import sys; F='/tmp/claude-0/s/227335531031/scratchpad/fs/'; sys.path.insert(0,F)
from bez import typ; from bezkor import K; from plus2 import R; from collections import Counter
D=F+'../bus/docs/plan-1217/compte5/reprise-1226/suites/'
bek=set(open(F+'../kl/alle.txt').read().split())|{'-'}
i=0; tr=Counter(); dup=set(); G=None
for f in ('suites-1.tsv','suites-2.tsv','gardees-NE-PAS-ENTRAINER/gardees.tsv'):
  src={'suites-1.tsv':'teil1.tsv','suites-2.tsv':'suites-2.tsv'}.get(f,'gardees.tsv'); Z=[]
  for l in open(F+src):
    z=l.rstrip('\n').split('\t')
    if z[4]=='bezug': i+=1; z[4]='bezug_'+K.get(i,typ(z[2],z[3],z[5],z[6]))
    if 'gardees' in f and z[2:4]==['Welche Scheine laufen bald ab?','bei wem zuerst?']: continue
    Z.append(z)
  if f=='suites-1.tsv': Z=Z[:276]
  open(D+f,'w').write('\n'.join('\t'.join(z) for z in Z)+'\n'); c=Counter(z[4] for z in Z); print(f,len(Z),dict(c))
  if 'gardees' in f: G={(z[2],z[3]) for z in Z}
  else: tr+=c; dup|={(z[2],z[3]) for z in Z}
bad=[r for r in R if r[1] not in bek]; assert not bad,bad
n=[r for r in R if (r[2],r[3]) not in dup]; assert len({(r[2],r[3]) for r in n})==len(n); print('doppelt weg',len(R)-len(n)); assert not (({(r[2],r[3]) for r in n}|dup)&G)
open(D+'suites-3.tsv','w').write('\n'.join('\t'.join(r) for r in n)+'\n'); tr+=Counter(r[4] for r in n)
print('suites-3',len(n)); print(sum(tr.values())); [print(k,v) for k,v in tr.most_common()]
