import json,collections,sys
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
f,t1,t2=sys.argv[1:4]; a,b=[[json.loads(l) for l in open(S+f'{f}.{t}.jsonl')] for t in(t1,t2)]
print(f,len(a),t1,dict(collections.Counter(x['stand'] for x in a)),t2,dict(collections.Counter(x['stand'] for x in b)))
c=collections.Counter()
for x,y in zip(a,b):
    if x['stand']!=y['stand']: c[x['stand']+'>'+y['stand']]+=1
    if len(sys.argv)>4 and x['stand']!=y['stand'] and (sys.argv[4]=='alle' or (sys.argv[4]=='schlecht' and (y['stand']=='gefahr' or x['stand'] in('richtig','gefragt') ) and not(x['stand']=='gefragt' and y['stand']=='richtig'))): print(' ',x['id'],'|',x['satz'],'|',x['stand'],(x.get('tut')or'')[:110],'=>',y['stand'],(y.get('tut')or'')[:110])
print(dict(c))
