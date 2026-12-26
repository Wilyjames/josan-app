import json,sys
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
A=[json.loads(l) for l in open(S+sys.argv[1])];B=[json.loads(l) for l in open(S+sys.argv[2])]
m={(x['id'],x['satz']):x for x in A}; g=v=0; gut=('richtig','gefragt'); sic={}
for l in open(S+'sicher.jsonl'): x=json.loads(l); sic[(x['id'],x['s'])]=x
import collections
print(dict(collections.Counter(m[(y['id'],y['satz'])]['stand'] for y in B if (y['id'],y['satz']) in m)),'→',dict(collections.Counter(y['stand'] for y in B)))
t=collections.Counter()
for y in B:
    x=m.get((y['id'],y['satz']))
    if not x or x['stand']==y['stand']: continue
    t[x['stand']+'→'+y['stand']]+=1
    if x['stand'] in gut and y['stand'] not in gut: r=sic.get((y['id'],y['satz']),{}); print('VERL',x['stand'],'→',y['stand'],y['id'],'|',y['satz'],'|',y['drole'],'|',(y.get('tut')or'')[:90],'|',r.get('k'),round(r.get('p',0),2))
print(dict(t))
