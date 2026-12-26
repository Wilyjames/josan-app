import json,sys,re
p=sys.argv[1]; n=int(sys.argv[2])
for i in (0,1,2):
    d=json.load(open(p+str(i)+'.json'))
    for x in d:
        if 'fehler' in x: print('##',x['p'],'FEHLER',x['fehler']); continue
        print('##',x['p'])
        for j,z in enumerate(x['zug']):
            r=z.get('r',''); r=re.sub(r'^W Wily \d\d:\d\d ','',r); r=re.sub(r'Verstanden (Zeit|Person|Gemeint|Baustelle|Fahrzeug|Material|Unterkunft) : ','V:',r); r=re.sub(r'(Quelle:|Was jetzt\?).*','',r)
            r=r.replace('Wily führt das erst nach deinem Ja aus.','').replace('Das passiert nach deinem Ja:','⇒')
            if r.startswith('⟂'): r='⟂'+r[-n:]
            print('  >',z['q'],'\n     ',r[:n])
