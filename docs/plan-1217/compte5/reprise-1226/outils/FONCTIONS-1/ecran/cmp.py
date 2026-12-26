import json,re,sys
def lade(f):
    r={}
    for l in open(f):
        d=json.loads(l)
        r[d['seite']]=(d['h'],[re.sub(r' \d+/\d+$','',x[1])[:60] for x in d['hell'] if x[0]=='rollkasten'],[x for x in d['hell'] if x[0]!='rollkasten'])
    return r
a=lade(sys.argv[1]); z=lade(sys.argv[2])
for s in z:
    if s not in a: print(s,'fehlt am 22.12.'); continue
    neu=[x for x in z[s][1] if x.split('«')[0] not in [y.split('«')[0] for y in a[s][1]]]
    weg=[x for x in a[s][1] if x.split('«')[0] not in [y.split('«')[0] for y in z[s][1]]]
    print(f"{s}: Höhe {a[s][0]} → {z[s][0]}", ('| NEUE Kästen: '+' ; '.join(neu)) if neu else '', ('| Kästen weg: '+' ; '.join(weg)) if weg else '')
