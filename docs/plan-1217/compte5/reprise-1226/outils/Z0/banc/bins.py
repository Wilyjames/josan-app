import json,sys
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
sic={}
for l in open(S+'sicher.jsonl'): x=json.loads(l); sic[(x['id'],x['s'])]=x
R=[]
for f in sys.argv[1].split(','):
    for l in open(S+f+'.0.9.jsonl'):
        y=json.loads(l)
        if y['id'].startswith('mat-'): continue
        R.append((y,sic[(y['id'],y['satz'])]))
print(len(R),'richtig',sum(y['stand']=='richtig' for y,_ in R),'gefragt',sum(y['stand']=='gefragt' for y,_ in R),'Leser',sum(r['ok'] for _,r in R))
for lo,hi in [(0,.3),(.3,.4),(.4,.5),(.5,.6),(.6,.7),(.7,.8),(.8,.85),(.85,.9),(.9,1.01)]:
    T=[(y,r) for y,r in R if lo<=r['p']<hi]; n=len(T)
    if not n: continue
    ok=lambda y:y['stand']=='richtig'
    F=[(y,r) for y,r in T if not ok(y)]
    print(f'{lo}-{hi} n={n} Wily richtig {sum(ok(y) for y,_ in T)} gefragt {sum(y["stand"]=="gefragt" for y,_ in T)} | Leser richtig {sum(r["ok"] for _,r in T)} | Wily falsch&Leser recht: {sum(r["ok"] for y,r in F)} (davon gefragt {sum(r["ok"] and y["stand"]=="gefragt" for y,r in F)}) | Wily recht&Leser falsch {sum(ok(y) and not r["ok"] for y,r in T)}')
