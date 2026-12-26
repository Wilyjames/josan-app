import json,collections,sys
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
P={}
for l in open(S+'sicher.jsonl'):
    x=json.loads(l); P[x['s']]=x['p']
G=['richtig','gefragt','weiter']
def rank(s): return {'richtig':3,'gefragt':2,'gehalten':1,'weiter':1,'nichts':1,'gefangen':1,'daneben':0,'gefahr':-1,'panne':0}[s]
tot={t:collections.Counter() for t in(.85,.9,.95)}
for f in sys.argv[1:]:
    a,b=[[json.loads(l) for l in open(S+f'{f}.{t}.jsonl')] for t in('0','0.85')]
    for t in tot:
        c=collections.Counter()
        for x,y in zip(a,b):
            if P.get(x['satz'],.99)<t or x['stand']==y['stand']: continue
            c['besser' if rank(y['stand'])>rank(x['stand']) else 'schlechter']+=1
            if y['stand']=='gefahr': c['neu gefahr']+=1
            if x['stand']=='gefahr': c['gefahr weg']+=1
            if x['stand']=='richtig': c['richtig verloren']+=1
            if y['stand']=='richtig': c['richtig gewonnen']+=1
        tot[t]+=c; print(f,t,dict(c))
for t in tot: print('ALLE',t,dict(tot[t]))
