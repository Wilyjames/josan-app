import json,sys
# p6.py <T typé> <liste> <mesures…>
T=[x['antwort'] for x in json.load(open(f'ma-{sys.argv[1]}.json'))]; H=[l.strip() for l in open(sys.argv[2])]
e=lambda s:''.join(c for c in s.lower().replace('okay','ok').replace('ß','ss').replace('zwanzig','20').replace('dreissig','30').replace('fünfzig','50') if c.isalnum())
def oh(s): w=s.split(); return ' '.join(w[3:] if w[:2]==['W','Wily'] else w)
for f in sys.argv[3:]:
    Z={}
    for x in json.load(open(f'ma-{f}.json')):
        i=int(x['datei'][1:4]); s=H[i]; z=Z.setdefault(x['datei'][0],dict(n=0,richtig=0,knopf=0,fragt=0,daneben=0,sagt=0,falsch=0,nachricht=0,ms=[])); a=oh(x['antwort']); t=oh(T[i]); z['n']+=1
        if 'Stimmt das?' in a: w='richtig' if e(s) in e(a) else 'fragt'
        elif x['fehlt'] or not a: w='sagt'
        elif x['knoepfe']: w='knopf' if any(e(s) in e(k) for k in x['knoepfe']) else 'daneben'
        elif a[:32]==t[:32] or e(x['bulle'])==e(s): w='richtig'
        else: w='falsch'
        z[w]+=1; m=w=='falsch' and ('achricht' in a[:20] or 'nliegen' in a[:30] or 'roblem' in a[:30]); z['nachricht']+=m
        if x.get('nachSprechen'): z['ms'].append(x['nachSprechen'])
        if w in('falsch','daneben') and '-v' in sys.argv[0:1]+[sys.argv[-1]]: pass
        if w=='falsch': print('  ',f,x['datei'][:4],s,'|',x['bulle'][:45],'|',a[:70])
    G=dict(n=0); 
    for g,z in sorted(Z.items()):
        m=sorted(z.pop('ms')); print(f,g,z,m[len(m)//2] if m else None)
        for k,v in z.items(): G[k]=G.get(k,0)+v
    print('==',f,G)
