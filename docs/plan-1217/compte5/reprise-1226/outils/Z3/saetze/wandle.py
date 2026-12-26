import sys,json,re,collections
import os; B=os.environ['S']+'/'
K=json.load(open(B+'base22/scripts/wily-trainiert-1225/klassen.json'))
n=lambda t:re.sub(r'[^a-zäöüß0-9 ]','',t.lower()).strip()
alt=set()
for f in ('saetze','neu-1225','saetze-s2-1225'):
    for l in open(B+f'base22/scripts/wily-trainiert-1225/{f}.tsv'):
        p=l.rstrip('\n').split('\t')
        if len(p)>2: alt.add(n(p[2]))
weg=[];aus=[];ges=set();zahl=collections.Counter()
for f in sys.argv[1:]:
    c=None
    for l in open(f):
        l=l.strip()
        if not l: continue
        if l.startswith('# '): c=l[2:]; assert c in K,c; continue
        z=c
        if l.startswith('=> '): z,l=l[3:].split(' ',1); assert z in K,z; zahl[c+' nachbar']+=1
        else: zahl[c]+=1
        if n(l) in ges: print('doppelt:',l); continue
        if n(l) in alt: weg.append(z); continue
        ges.add(n(l)); aus.append(f"{z}\tz3\t{l}")
for k,v in ():
    if v!=(10 if 'nachbar' in k else 40): print(k,v)
open(B+'saetze/alle.tsv','w').write('\n'.join(aus)+'\n'); print(len(aus),'weg',len(weg))
