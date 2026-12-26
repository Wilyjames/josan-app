import json,re,sys,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
S={}
for f in glob.glob(sys.argv[1]+'-[0-9].json'):
    for x in json.load(open(f)): S[x['id']]=x
R={};bad=[]
for f in sorted(glob.glob(sys.argv[1]+'-[0-9].out')):
    for l in open(f):
        r=json.loads(l); x=S.get(r['id']); 
        if not x: continue
        t=(r.get('t') or r.get('fehler') or '').split('☆',1)[-1]
        if x['fehlt']: ok= bool(re.search(r'fehlt noch|Mit wem|Welche|Von wann|Wann|Wer |Für wen|Bis wann|Wie viele|\?',t)) and not r.get('ja')
        elif x['id'].startswith('krank_gesagt'): ok=bool(re.search(r'Krankmeldung eintragen Entwurf — wartet.*Enno|Enno Sandmark ist heute noch nicht als abwesend.*(Ja, eintragen|Krankmeldung)',t))
        else: ok=bool(re.search(x['titel'],t)) and bool(re.search(x['muss'],t,re.S))
        k=x['id'].split('#')[0]; R.setdefault(k,[0,0]); R[k][1]+=1; R[k][0]+=ok
        if not ok: bad.append((k,('JA ' if r.get('ja') else '   ')+('?' if x['fehlt'] else '')+x['satz'],t[:int(sys.argv[2]) if len(sys.argv)>2 else 230]))
for k,v in R.items(): print(k,v)
print('GESAMT',sum(v[0] for v in R.values()),'/',sum(v[1] for v in R.values()))
for b in bad: print(' | '.join(b))
