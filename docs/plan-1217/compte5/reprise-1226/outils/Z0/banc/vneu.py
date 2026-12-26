import json,sys,collections
S='/tmp/claude-0/s/542888767230/scratchpad/vm/'
sic={}
for l in open(S+'sicher.jsonl'):
    x=json.loads(l); sic[(x['id'],x['s'])]=x
W=[];V=[];B=collections.Counter();N=0;st=[collections.Counter(),collections.Counter()]
for f in sys.argv[1].split(','):
    try: a=[json.loads(l) for l in open(S+f+'.0.jsonl')];b=[json.loads(l) for l in open(S+f+'.0.9.jsonl')]
    except FileNotFoundError: continue
    for x,y in zip(a,b):
        N+=1; st[0][x['stand']]+=1; st[1][y['stand']]+=1; r=sic.get((y['id'],y['satz']),{})
        if x['stand']!='richtig' and y['stand']=='richtig': W.append((x,y,r))
        if x['stand'] in('richtig','gefragt') and y['stand'] not in('richtig','gefragt'): V.append((x,y,r))
        if r.get('ok') and r['p']>=.85 and y['stand'] not in('richtig','gefragt'): B[(y.get('tut')or'')[:45]]+=1; 
        if 'z' in sys.argv[2:] and r.get('ok') and r['p']>=.85 and y['stand'] not in('richtig','gefragt'): print(y['stand'],'%.2f'%r['p'],y['id'],'|',y['satz'],'|',y['drole'],'|',(y.get('tut')or'')[:140])
print(N,'aus',dict(st[0]),'an',dict(st[1])); print('gewonnen',len(W),'verloren',len(V))
for x,y,r in V: print('VERL',x['stand'],'→',y['stand'],y['id'],'|',y['satz'],'|',y['drole'],'|',(y.get('tut')or'')[:110],'|',r.get('k'),round(r.get('p',0),2))
print('Leser recht ≥.85, Wily nicht:',sum(B.values())); 
