import json,re,sys
R={x['id'][1:]:x for x in json.load(open(sys.argv[1]))}; H=json.load(open(sys.argv[2])); still=len(sys.argv)>3
def n(a):
    a=re.sub(r'\b\d\d:\d\d Uhr|Wily \d\d:\d\d','',a.get('antwort','')); a=re.sub(r'(?i)für musterstadt','für musterstadt',a); a=re.sub(r'Verstanden .*?(?= (KW|Fakten|[A-ZÄÖÜ][a-zäöü]+ [a-z]))','',a); a=a.replace('(Januar 2027)','').replace('(04.01.2027 bis 08.01.2027)',''); return re.sub(r'\W+',' ',a).strip().lower()
ok={'s':0,'n':0}; fr={'s':0,'n':0}; z={'s':0,'n':0}
for h in H:
    r=R[h['id'][1:]]; a=h['id'][0]; z[a]+=1; g=n(r)==n(h)
    if g: ok[a]+=1; continue
    q='meinst du' in h.get('antwort','')
    if q: fr[a]+=1
    if not still: print(('FRAGT ' if q else 'FAUX  ')+h['id'],'|',h['text'],'|',h.get('bulle'),'\n      R:',r.get('antwort','')[:170],'\n      H:',h.get('antwort','')[:230])
print('même réponse',ok,'demande',fr,'sur',z,'somme',sum(ok.values()),'+',sum(fr.values()))
