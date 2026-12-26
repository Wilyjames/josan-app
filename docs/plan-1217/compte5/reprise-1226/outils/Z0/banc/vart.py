import json,collections,re,sys
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
P={}
for l in open(S+'sicher.jsonl'):
    x=json.loads(l); P[x['s']]=(x['k'],x['p'])
G=['richtig']
def rank(s): return {'richtig':3,'gefragt':2,'gehalten':1,'weiter':1,'nichts':1,'gefangen':1,'daneben':0,'gefahr':-1,'panne':0}[s]
C=collections.defaultdict(collections.Counter)
for i in range(4):
    a,b=[[json.loads(l) for l in open(S+f'anders{i}.{t}.jsonl')] for t in('0','0.85')]
    for x,y in zip(a,b):
        if x['stand']==y['stand']: continue
        k,p=P[x['satz']]; art='frage' if re.search(r'-f\d+$|^(ma_)?[wx]:|^st:',k) else ('MA-karte' if k.startswith('ma') else 'karte'); 
        for t in(.85,.9,.95,.97,.98,.99):
            if p>=t:
                c=C[(art,t)]; c['gew' if rank(y['stand'])>rank(x['stand']) else 'verl']+=1
                if y['stand']=='gefahr': c['gefahr+']+=1; 
                if y['stand']=='gefahr' and t==.9: print(k,round(p,3),x['satz'][:70])
                if x['stand']=='gefahr': c['gefahr-']+=1
for k in sorted(C): print(k,dict(C[k]))
