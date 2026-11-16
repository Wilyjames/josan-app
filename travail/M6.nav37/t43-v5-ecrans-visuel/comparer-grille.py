import json, sys, re
from collections import OrderedDict
def charge(p):
    t = open(p).read(); o = json.loads(t[t.index('{'):])
    d = {}
    for s in o['saetze']:
        for l in s.get('laeufe', []):
            tag = l.get('tag', '')
            m = re.match(r'(aus|ein)-(.+)-(390|1440)-(hell|dunkel)$', tag)
            if not m: continue
            d[(m.group(2), m.group(3), m.group(4), m.group(1))] = l
    return d
CASSE = ["seiteUeber", "nCoupes", "nDehors"]
CPT = ["nVisibles", "nKnopf"]
def val(l, champ):
    m = l.get('mess') or {}
    return m.get(champ)
d = charge(sys.argv[1])
bancs = sorted({k[0] for k in d})
print("%-28s %-5s %-7s | %s" % ("banc", "larg", "theme", "seiteUeber  nCoupes  nDehors  nVisibles  nKnopf  texteLang"))
casse_nouvelle = []
for b in bancs:
    for larg in ("390", "1440"):
        for th in ("hell", "dunkel"):
            a = d.get((b, larg, th, "aus")); e = d.get((b, larg, th, "ein"))
            if not a or not e: continue
            ligne = []
            for c in CASSE + CPT:
                va, ve = val(a, c), val(e, c)
                ligne.append("%s%s" % (va, "" if va == ve else "->%s" % ve))
                if c in CASSE and va != ve: casse_nouvelle.append((b, larg, th, c, va, ve))
            la, le = a.get('texteLang'), e.get('texteLang')
            ligne.append("%s%s" % (la, "" if la == le else "->%s(%+d)" % (le, (le or 0) - (la or 0))))
            diff = any("->" in x for x in ligne)
            if diff or sys.argv[2:] == ["tout"]:
                print("%-28s %-5s %-7s | %s" % (b, larg, th, "  ".join(ligne)))
print()
print("=== CHAMPS DE CASSE QUI BOUGENT (seiteUeber / nCoupes / nDehors) ===")
if casse_nouvelle:
    for x in casse_nouvelle: print("  ", x)
else:
    print("   AUCUN : aucun debordement de page, aucune coupe de plus, aucun element hors ecran de plus.")
print()
print("=== bancs identiques sur TOUS les champs nommes (hors texteMd5) ===")
from collections import defaultdict
etat = defaultdict(list)
for b in bancs:
    nb = 0
    for larg in ("390", "1440"):
        for th in ("hell", "dunkel"):
            a = d.get((b, larg, th, "aus")); e = d.get((b, larg, th, "ein"))
            if not a or not e: continue
            ch = [c for c in CASSE + CPT if val(a, c) != val(e, c)]
            if a.get('texteLang') != e.get('texteLang'): ch.append('texteLang')
            kla = (a.get('mess') or {}).get('klassen'); kle = (e.get('mess') or {}).get('klassen')
            if kla != kle: ch.append('klassen')
            if ch: nb += 1
    etat["bouge" if nb else "identique"].append(b)
for k in ("identique", "bouge"):
    print(" %-10s %2d : %s" % (k, len(etat[k]), ", ".join(etat[k])))
