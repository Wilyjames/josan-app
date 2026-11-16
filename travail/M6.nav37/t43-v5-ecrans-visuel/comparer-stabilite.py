import json, sys, re
from collections import defaultdict
def charge(p):
    t = open(p).read(); o = json.loads(t[t.index('{'):])
    d = {}
    for s in o['saetze']:
        for l in s.get('laeufe', []):
            m = re.match(r'(aus|ein)-(.+)-(390|1440)-(hell|dunkel)$', l.get('tag',''))
            if m: d[(m.group(2), m.group(3), m.group(4), m.group(1))] = l
    return d
def sig(d, b, larg, th):
    a = d.get((b,larg,th,'aus')); e = d.get((b,larg,th,'ein'))
    if not a or not e: return None
    ma, me = a.get('mess') or {}, e.get('mess') or {}
    return ((me.get('nVisibles') or 0)-(ma.get('nVisibles') or 0),
            (me.get('nKnopf') or 0)-(ma.get('nKnopf') or 0),
            (e.get('texteLang') or 0)-(a.get('texteLang') or 0),
            (me.get('seiteUeber') or 0)-(ma.get('seiteUeber') or 0),
            (me.get('nCoupes') or 0)-(ma.get('nCoupes') or 0),
            (me.get('nDehors') or 0)-(ma.get('nDehors') or 0))
p1 = charge(sys.argv[1]); p2 = charge(sys.argv[2])
bancs = sorted({k[0] for k in p1} | {k[0] for k in p2})
stable, instable, nul = [], [], []
for b in bancs:
    for larg in ("390","1440"):
        for th in ("hell","dunkel"):
            s1, s2 = sig(p1,b,larg,th), sig(p2,b,larg,th)
            cle = "%s %s %s" % (b, larg, th)
            if s1 is None or s2 is None: instable.append((cle,"absent",s1,s2)); continue
            if s1 == (0,0,0,0,0,0) and s2 == (0,0,0,0,0,0): nul.append(cle)
            elif s1 == s2: stable.append((cle, s1))
            else: instable.append((cle,"diverge",s1,s2))
print("=== PAIRES IDENTIQUES dans LES DEUX passes (aucun ecart) : %d / %d" % (len(nul), len(nul)+len(stable)+len(instable)))
print("=== ECARTS STABLES (meme signature aux deux passes, ordres opposes) : %d" % len(stable))
par = defaultdict(list)
for cle, s in stable: par[s].append(cle)
for s in sorted(par, key=lambda x: (-len(par[x]), x)):
    print("   dElem=%+d dBtn=%+d dCar=%+d  dSeiteUeber=%+d dCoupes=%+d dDehors=%+d   x%d" % (s + (len(par[s]),)))
    for c in sorted(par[s]): print("        ", c)
print()
print("=== DIVERGENTS entre les deux passes (a rejouer, PAS a classer en bruit) : %d" % len(instable))
for x in instable: print("   ", x[0], x[1], "p1=", x[2], "p2=", x[3])
