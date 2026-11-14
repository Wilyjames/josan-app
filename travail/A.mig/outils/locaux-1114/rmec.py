import json,sys
ks=set(sys.argv[1:])
p='docs/schalter/ETAT-CIBLE.json'; raw=open(p).read(); c=json.loads(raw)
n=len(c['eintraege']); c['eintraege']=[e for e in c['eintraege'] if not (e['quelle']=='read_from' and e['cle'] in ks)]
print(n,'→',len(c['eintraege']))
ind=1 if raw.startswith('{\n "') else 2
json.dump(c,open(p,'w'),ensure_ascii=False,indent=ind); open(p,'a').write('\n')
