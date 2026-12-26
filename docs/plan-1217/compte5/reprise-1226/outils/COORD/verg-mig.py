import json,os,re
S=os.getcwd()
f={}
for n in os.listdir('wt-zug2/supabase/migrations'):
    m=re.match(r'(\d{14})_(.*)\.sql$',n)
    if m: f[m[1]]=n
s={x['version'] for x in json.load(open('a-staging-mig.json'))}; p={x['version'] for x in json.load(open('a-prod-mig.json'))}
print('code',len(f),'test',len(s),'prod',len(p))
print('CODE not PROD'); [print(' ',v,f[v][15:80],'TEST' if v in s else '-') for v in sorted(f) if v not in p]
print('CODE not TEST'); [print(' ',v,f[v][15:80],'PROD' if v in p else '-') for v in sorted(f) if v not in s]
print('PROD not CODE',sorted(p-set(f))); print('TEST not CODE',sorted(s-set(f)))
a=json.load(open('a-staging-key.json'))[0]['value'];b=json.load(open('a-prod-key.json'))[0]['value']
print('keys test',len(a),'prod',len(b))
print('DIFF'); [print(' ',k,'| test',a.get(k),'| prod',b.get(k)) for k in sorted(set(a)|set(b)) if a.get(k)!=b.get(k)]
from collections import Counter
print(Counter(str(v) for v in b.values()).most_common(12))
A={x['jobname']:(x['schedule'],x['active']) for x in json.load(open('a-staging-cron.json'))};B={x['jobname']:(x['schedule'],x['active']) for x in json.load(open('a-prod-cron.json'))}
print('CRON diff'); [print(' ',k,A.get(k),B.get(k)) for k in sorted(set(A)|set(B)) if A.get(k)!=B.get(k)]
