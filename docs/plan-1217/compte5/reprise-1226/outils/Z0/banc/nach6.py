import json,re,sys
S='/tmp/claude-0/s/542888767230/scratchpad/'; alt,neu=sys.argv[1:3]
norm=lambda r:re.sub(r'\W+',' ',re.sub(r'\d\d:\d\d( Uhr)?','',r or '')).strip()[:1400]; ohneK=lambda r:norm((r or '').split('⏎ KNOPF')[0])
A=json.load(open(S+alt+'-alles.json')); N={}
import glob
for f in glob.glob(S+alt+'-noten*.txt'):
    for l in open(f):
        c=[z.strip() for z in l.rstrip('\n').split('|')]; 
        if len(c)>=3: N[(c[0],c[1])]=(c+['']*6)[2:6]
D={}
for i in '1234':
    for x in json.load(open(S+f'{neu}-neu/r{i}.json')):
        if x.get('q'): D.setdefault((x['p'],x['q']),[]).append(x)
off=[]; out=[]
for x in A:
    q=D[(x['p'],x['satz'])]; q=q.pop(0) if len(q)>1 else q[0]; y=dict(nr=x['nr'],p=x['p'],art=x['art'],satz=x['satz'],soll=x['soll'],v2=dict(art=q['art'],r=q.get('r') or ''),neu=x['neu'],alt=x['alt'],n_neu=N.get((x['nr'],x['b_neu']),[None]*4),n_alt=N.get((x['nr'],x['b_alt']),[None]*4))
    for v in('neu','alt','aus'):
        if ohneK(x[v]['r'])==ohneK(y['v2']['r']): y['n']=N.get((x['nr'],x['b_'+v]),['gleich',None,None,None]); break
    else: off.append(y)
    out.append(y)
json.dump(out,open(S+neu+'-nach.json','w'),ensure_ascii=False); print(neu,len(out),'anders als alle drei',len(off))
open(S+neu+'-pruef.md','w').write(''.join(f"## {y['nr']} | {y['p']} | {y['art']}\nSATZ: {y['satz']}\nGEMEINT: {y['soll']}\nANTWORT A ({y['v2']['art']}): {y['v2']['r'][:1300]}\n\n" for y in off))
for y in off: print(y['nr'],y['p'],'|',y['satz'][:80],'|',y['n_neu'][0],'|',y['v2']['r'][:230])
