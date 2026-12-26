import sys,glob,csv,zipfile,re,json,subprocess
from collections import defaultdict
n=lambda x: round(float(str(x).replace('.','').replace(',','.')),2) if ',' in str(x) else round(float(x or 0),2)
soll={'dez':dict(Alba=(2550,2718),Bruno=(2760,2936),Dario=(600,600),Elif=(2520,2632),Falk=(2520,2664),Hanno=(2544.38,2720.38),Ida=(2355,2499),Jaro=(2340,2476),Summe=(18189.38,19245.38)),
 'mjan':dict(Alba=2520,Cleo=2640,Dario=632.96,Elif=2520,Falk=2520,Hanno=2662.5,Ida=2400,Jaro=2688,Summe=18583.46),'mjaus':dict(Alba=2520,Cleo=2640,Dario=602.88,Elif=2520,Falk=2520,Hanno=2662.5,Ida=2400,Jaro=2688,Summe=18553.38),'mjdez':dict(Alba=(2550,2718),Bruno=(2760,2936),Dario=(600,600),Elif=(2520,2632),Falk=(2520,2664),Hanno=(2544.38,2720.38),Ida=(2355,2499),Jaro=(2340,2476),Summe=(18189.38,19245.38)),
 'jan':dict(Alba=2520,Cleo=2640,Dario=600,Elif=2520,Falk=2520,Hanno=2662.5,Ida=2400,Jaro=2688,Summe=18550.5),
 'mf':dict(Anna=(1200,1280),Boris=(1320,1400),Cora=(2680,2840),Dora=(2680,2848),Emil=(2400,2528),Fritz=(360,260),Greta=(2520,2199.25),Hugo=(1481.25,-138.75),Ines=(1680,1760),Jonas=(600,640),Karla=(2520,2640),Summe=(19441.25,18256.5)),
 'pf':{}}
d=sys.argv[1]; S=soll.get(d,{})
rows=list(csv.reader(open(glob.glob(d+'/CSV*')[0],encoding='utf-8-sig'),delimiter=';')); h=rows[0]
C={r[0].split()[0]:(n(r[h.index('Brutto')]),n(r[h.index('Auszahlung')]),n(r[h.index('Abzuege')]),n(r[h.index('VMA')])) for r in rows[1:] if len(r)>8}
D=defaultdict(lambda:[0,0,0])
for r in list(csv.reader(open(glob.glob(d+'/DATEV*')[0],encoding='utf-8-sig'),delimiter=';'))[1:]:
    if len(r)<8: continue
    b=n(r[7]); k=r[1].split()[0]; D[k][1]+=b
    if r[4]=='1005': D[k][2]+=b
    elif r[4][0]!='2': D[k][0]+=b
z=zipfile.ZipFile(glob.glob(d+'/Excel*')[0]); ss=[re.sub('<[^>]+>','',x) for x in re.findall(r'<si>(.*?)</si>',z.read('xl/sharedStrings.xml').decode(),re.S)] if 'xl/sharedStrings.xml' in z.namelist() else []
X={}
for nm in z.namelist():
    if 'worksheets/sheet' in nm:
        for r in re.findall(r'<row.*?</row>',z.read(nm).decode(),re.S):
            c=[(ss[int(v)] if 't="s"' in a else re.sub('<[^>]+>','',v)) for a,v in re.findall(r'<c([^>]*)>.*?<(?:v|t)[^>]*>(.*?)</(?:v|t)>',r,re.S)]
            if 'Brutto' in c: xb=c.index('Brutto')
            if len(c)>=11 and c[0].split()[0] in C: X[c[0].split()[0]]=(round(float(c[xb]),2),round(float(c[-1]),2))
P={}
for l in subprocess.run(['pdftotext','-layout',glob.glob(d+'/PDF*')[0],'-'],capture_output=True,text=True).stdout.splitlines():
    w=l.split()
    if w and w[0] in C:
        m=re.findall(r'-?[\d.]+,\d\d €',l); P[w[0]]=[n(x[:-2]) for x in m]
bad=0
for k,(b,a,ab,v) in C.items():
    e=[]
    s=S.get(k); 
    if s is None: e.append('sans attendu')
    elif (s if isinstance(s,tuple) else (s,a))!=(b,a): e.append(f'attendu {s}')
    if k!='Summe':
        if abs(D[k][0]-b)>.004: e.append(f'DATEV brut {D[k][0]:.2f}')
        if abs(D[k][1]-a)>.004: e.append(f'DATEV versé {D[k][1]:.2f}')
    if X.get(k)!=(b,a): e.append(f'Excel {X.get(k)}')
    if b not in P.get(k,[]) or -a not in P.get(k,[]) and a not in P.get(k,[]): e.append(f'PDF {P.get(k)}')
    bad+=bool(e); print(f'{k:7} {b:>10.2f} {a:>10.2f}', 'juste' if not e else e)
for k in S:
    if k not in C: bad+=1; print('manque',k)
try:
    A=json.load(open('mf3-ab.json' if d=='mf' else 'pf3-ab.json' if d=='pf' else d+'-ab.json')); 
    for m,x in A.items():
        L=x['schnappschuss']['lohn']; print('clôture',m,x['status'],L['brutto'],L['auszahlung'],'juste' if (L['brutto'],L['auszahlung'])==C['Summe'][:2] else 'FAUX')
except Exception as e: print('clôture ?',e)
print('ÉCARTS',bad)
