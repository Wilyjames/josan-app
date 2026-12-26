import json,re,sys,random,collections
S='/tmp/claude-0/s/129357222990/scratchpad/'; D=S+'juge/'+sys.argv[1]+'/'
L=lambda v:{(x['p'],x['q']):x for x in json.load(open(D+v+'.json')) if x.get('q')}
A,B=L('alt'),L('neu'); so={}
for l in open(D+'alle.txt'):
    c=l.rstrip('\n').split('|'); so[('ma' if c[0]=='mitarbeiter' else c[0],c[2].strip())]=(c[1],c[-1])
roh=lambda r:re.sub(r'Verstanden als: „[^“]*“\s*','',re.sub(r' ⏎ KNOPF DARUNTER:.*?(?= ⏎ DANN|$)','',re.sub(r'W Wily \d\d:\d\d ','',r or '')))
n=lambda r:re.sub(r'\W+',' ',re.sub(r'\d\d:\d\d( Uhr)?','',roh(r))).strip()
random.seed(sys.argv[1]); key={}; o=[]
for i,q in enumerate(A,1):
    a,b=A[q],B.get(q,{'art':'fehlt','r':''}); g=a['art']==b['art'] and n(a['r'])==n(b['r']); s=random.random()<.5
    key[i]=dict(q=q,X='alt' if s else 'neu',Y='neu' if s else 'alt',gleich=g); x,y=(a,b) if s else (b,a)
    t=f"## {i} | {q[0]} | {so[q][0]}\nSATZ: {q[1]}\nGEMEINT: {so[q][1]}\nX ({x['art']}): {roh(x['r'])[:1000]}\n"
    o.append(t+('Y: gleich wie X, gleiche Note\n\n' if g else f"Y ({y['art']}): {roh(y['r'])[:1000]}\n\n"))
json.dump(key,open(D+'key.json','w'),ensure_ascii=False); open(D+'pruef.md','w').write(''.join(o))
print(len(A),len(B),'gleich',sum(k['gleich'] for k in key.values()),'Fehler',[collections.Counter(x['art'] for x in Z.values()).get('fehler',0) for Z in(A,B)])
