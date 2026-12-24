import json,sys
S='/tmp/claude-0/s/376444473252/scratchpad/inv/'
v1,v2=sys.argv[1:3]
for n in sys.argv[3:]:
    a,b=[json.load(open(f'{S}{v}/{n}.json')) for v in(v1,v2)]
    key=lambda x:(x[0],''.join(c for c in x[1] if not c.isdigit()).lower())
    nb={}
    for x in b['aus']: nb[key(x)]=max(nb.get(key(x),0),x[2])
    print('=====',n,a['hoehe'],b['hoehe']); seen=set()
    for x in a['aus']:
        k=key(x)
        if x[2] and k not in seen and not nb.get(k): seen.add(k); print(' ',x[0],x[3],'zu ' if k in nb else 'WEG',x[1][:100])
