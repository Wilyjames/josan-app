import re
D='src/modules/planspielFassung/'
def teile(t):
    # liefert Liste der Konflikte (ours, theirs) und eine Funktion zum Ersetzen
    return re.findall(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/c2/direkt-gefallen-1223\n', t, re.S)
def ersetze(t, neu):
    i=[0]
    def f(m):
        r=neu[i[0]]; i[0]+=1; return r
    t2=re.sub(r'<<<<<<< HEAD\n(.*?)=======\n(.*?)>>>>>>> origin/c2/direkt-gefallen-1223\n', f, t, flags=re.S)
    assert i[0]==len(neu), (i[0],len(neu)); return t2
# dauerlauf.js
p=D+'direkt/dauerlauf.js'; t=open(p).read(); k=teile(t); assert len(k)==2
kopf=k[0][1].split('export function')[0]+k[0][0]
b=k[1][0]
b=b.replace("if (nur && !nur.size && bericht && bericht.every((e) => e.zustand !== 'fehler')) continue","if (nur && !nur.size && bericht && !bericht.some(schadhaft)) continue")
assert 'schadhaft' in b
b=b.replace("fehler: a.fehler, ms: a.ms, gelesen: a.gelesen, teilweise: true","fehler: a.fehler, gefallen: a.gefallen, ms: a.ms, gelesen: a.gelesen, teilweise: true"); assert 'gefallen: a.gefallen' in b
b=b.replace("{ ...o, tabellen: [REST] })","{ ...o, tabellen: [REST], vorher: a.gefallen })"); assert 'vorher: a.gefallen' in b
open(p,'w').write(ersetze(t,[kopf,b]))
# kontext.js
p=D+'direkt/kontext.js'; t=open(p).read(); k=teile(t); assert len(k)==1; open(p,'w').write(ersetze(t,[k[0][0]+k[0][1]]))
# antrieb.js
p=D+'host/antrieb.js'; t=open(p).read(); k=teile(t); assert len(k)==3, len(k)
a=k[0][0].replace("gesagt = '', lesung = null","gesagt = '', gefallen = [], lesung = null"); assert 'gefallen = []' in a
n=k[1][0].replace("gut.get('QSTAND') || [])","gut.get('QSTAND') || [], gefallen)"); assert '|| [], gefallen)' in n
f="    gefallen = s.gefallen || []\n"+k[2][0]
open(p,'w').write(ersetze(t,[a,n,f]))
# gefallen.js : da()
p=D+'direkt/gefallen.js'; t=open(p).read()
alt="  if (typeof echt !== 'function') return { marke, seit, ende() {} }\n"; assert t.count(alt)==1
t=t.replace(alt,"  const da = (x) => !!(stand.get(x) || {}).gut   // sa dernière réponse est bonne\n  if (typeof echt !== 'function') return { marke, seit, da, ende() {} }\n")
alt="  return { marke, seit, ende() { if (rest.fetch === neu) rest.fetch = echt } }\n"; assert t.count(alt)==1
t=t.replace(alt,"  return { marke, seit, da, ende() { if (rest.fetch === neu) rest.fetch = echt } }\n"); open(p,'w').write(t)
# lauf.js : vorher
p=D+'direkt/lauf.js'; t=open(p).read()
alt="abbruch = null, zeuge = zeugeNeu } = {}) {"; assert t.count(alt)==1; t=t.replace(alt,"abbruch = null, zeuge = zeugeNeu, vorher = [] } = {}) {")
alt="gefallen: ohr.seit(0).filter((n) => !gesagt.has(n)"; assert t.count(alt)==1; t=t.replace(alt,"gefallen: [...new Set([...L(vorher).filter((n) => !ohr.da(n)), ...ohr.seit(0)])].filter((n) => !gesagt.has(n)")
alt=" * `zeuge` : qui dit"; assert t.count(alt)==1; t=t.replace(alt," * `vorher` : les sources tombées au premier temps d'une ouverture (oeffnen.js) ; elles restent nommées tant qu'elles n'ont pas répondu.\n * `zeuge` : qui dit"); open(p,'w').write(t)
