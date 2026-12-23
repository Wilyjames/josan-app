import json,re,collections,sys
S='/tmp/claude-0/s/626725422917/scratchpad/aus/'
def L(n): return {(x['p'],str(x['b']),x['seite']):x for x in map(json.loads,open(S+n+'/stand.jsonl'))}
a,b=L(sys.argv[1]),L(sys.argv[2]); m=collections.defaultdict(list); w=collections.defaultdict(list)
for k in a:
    if k not in b: print('fehlt',k); continue
    A=a[k]['text'].split('\n'); B=b[k]['text'].split('\n'); sa=set(A); sb=set(B)
    for t in sb-sa: m[re.sub(r'\d+','#',t)].append((k,t))
    for t in sa-sb: w[re.sub(r'\d+','#',t)].append((k,t))
for d,o,n in ((w,m,'WEG'),(m,w,'NEU')):
    l=sorted([(-len(v),k,v[0]) for k,v in d.items() if k not in o and len(k)>8]); print('=====',n,len(l))
    for c,k,v in l: print(-c,'/'.join(v[0]),'|',v[1][:180])
def agg(m,f):
    c=collections.Counter()
    for x in m.values():
        for y in x[f]: c[re.sub(r'\d{3,}|[0-9a-f-]{30,}','#',str(y))[:170]]+=1
    return c
for f in ['http4','konsole']:
    A,B=agg(a,f),agg(b,f); print('==',f,[(A[k],B[k],k) for k in set(A)|set(B) if A[k]!=B[k]])
print('breit',[k for k,x in b.items() if int(x['breit'])>int(x['b'])])
e=lambda x: sorted(re.findall(r'-?[\d.]+,\d\d ?€',x['text']))
print('lohn',[(k,e(a[k])==e(b[k])) for k in a if 'lohn' in k[2] or k[0]=='lohn'])
