# nombres qui changent : même phrase, autre nombre, par vue
import json,re,sys
from collections import Counter,defaultdict
S='/tmp/claude-0/s/626725422917/scratchpad/aus/'
L=lambda n:{(x['p'],str(x['b']),x['seite']):x['text'].split('\n') for x in map(json.loads,open(S+n+'/stand.jsonl'))}
a,b=L(sys.argv[1]),L(sys.argv[2]); t=lambda s:re.sub(r'\d+','#',s); m=defaultdict(list)
for k in a:
    if k not in b: continue
    A=defaultdict(Counter);B=defaultdict(Counter)
    for x in a[k]:A[t(x)][x]+=1
    for x in b[k]:B[t(x)][x]+=1
    for q in A:
        if q in B and len(q.strip())>6 and re.search('[A-Za-z]',q):
            w=A[q]-B[q];n=B[q]-A[q]
            if w and n: m[q].append((k,list(w)[0],list(n)[0]))
for q,l in sorted(m.items(),key=lambda x:-len(x[1])):
    if re.search(r'\.pdf|Stand #:#|vor # (Min|Std)|#:# Uhr|^#:#',q): continue
    k,w,n=l[0]; print(len(l),'/'.join(k),'|',w[:130],'→',n[:130])
