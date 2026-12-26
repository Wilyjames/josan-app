# pruefv.py <dir> <alt-noten.json,…> : 160 Leitungsfragen ; gleiche Antwort = gleiche Note
import json,sys,re,collections
S='/tmp/claude-0/s/542888767230/scratchpad/'; D=S+sys.argv[1]+'/'; alt={}
norm=lambda r:re.sub(r'\W+',' ',re.sub(r'\d\d:\d\d( Uhr)?','',(r or '')).split('⏎ KNOPF')[0]).strip()
for f in sys.argv[2].split(','):
    for x in json.load(open(S+f)): alt[(x['q'],norm(x['r']))]=x['n']
R={(x['p'],x['q']):x for i in 'ab' for x in json.load(open(D+f'r{i}.json')) if x.get('q')}; A=[]
for i in sys.argv[3]:
    for k,l in enumerate(open(S+f'frage80{i}.txt'),1):
        t=l.rstrip('\n').split('|'); x=R.get((t[0],t[2]),{'art':'fehlt','r':''}); A.append(dict(id=f'{i}{k}',p=t[0],q=t[2],soll=t[3],thema=t[4],art=x['art'],r=x['r'],n=alt.get((t[2],norm(x['r'])))))
json.dump(A,open(D+'alles.json','w'),ensure_ascii=False); print(len(A),collections.Counter(x['art'] for x in A),[(x['id'],x['r'][:50]) for x in A if x['art'] in('schirm','fehlt','fehler')],'offen',collections.Counter(x['id'][0] for x in A if not x['n']))
for g,n in(('y','1'),('z','2')):
    open(D+f'pruef{n}.md','w').write(''.join(f"## {x['id']} | {x['p']} | {x['thema']}\nSATZ: {x['q']}\nGEMEINT: {x['soll']}\nANTWORT ({x['art']}): {(x['r'] or '')[:1100]}\n\n" for x in A if x['id'][0] in g and not x['n']))
