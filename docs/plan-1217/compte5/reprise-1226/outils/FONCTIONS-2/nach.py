import json,sys,subprocess
# listes des cas « falsch » à rejouer : nach.py <T> <liste> <mesure>  → liste wav
T=[x['antwort'] for x in json.load(open(f'ma-{sys.argv[1]}.json'))]; H=[l.strip() for l in open(sys.argv[2])]
e=lambda s:''.join(c for c in s.lower().replace('okay','ok') if c.isalnum())
def oh(s): w=s.split(); return ' '.join(w[3:] if w[:2]==['W','Wily'] else w)
o=[]
for x in json.load(open(f'ma-{sys.argv[3]}.json')):
    i=int(x['datei'][1:4]); a=oh(x['antwort'])
    if x['fehlt'] or not a or x['knoepfe'] or a[:32]==oh(T[i])[:32] or e(x['bulle'])==e(H[i]) or 'Stimmt das' in a: continue
    o.append(x['datei'])
print(','.join(o))
