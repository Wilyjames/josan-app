import json, sys, io, re
IGNORE = {"vignette", "bild", "datei", "ms", "dauer", "zeit"}
PORT = re.compile(r"localhost:\d+")
def norm(x):
    if isinstance(x, str): return PORT.sub("localhost:PORT", x)
    if isinstance(x, dict): return {k: norm(v) for k, v in x.items() if k not in IGNORE}
    if isinstance(x, list): return [norm(v) for v in x]
    return x
def charge(p):
    t = io.open(p, encoding="utf-8").read(); i = t.rindex("ERGEBNIS ")
    return json.loads(t[i+9:].strip().split("\n")[0])
def plat(p):
    d = charge(p); out = {}
    for s in d["saetze"]:
        if "laeufe" not in s: out[("FEHLER", s.get("name"))] = s.get("fehler"); continue
        for i, l in enumerate(s["laeufe"]):
            k = (s["name"], str(l.get("nr")), str(l.get("breite")), str(l.get("schema") or l.get("thema")), i)
            out[k] = norm({kk: vv for kk, vv in l.items() if kk not in IGNORE})
    return out
def diff(a, b, ch=""):
    r = []
    if type(a) != type(b): return [(ch, a, b)]
    if isinstance(a, dict):
        for k in sorted(set(a) | set(b)): r += diff(a.get(k), b.get(k), ch + "." + str(k))
    elif isinstance(a, list):
        if len(a) != len(b): return [(ch + ".len", len(a), len(b))]
        for i, (x, y) in enumerate(zip(a, b)): r += diff(x, y, ch + "[%d]" % i)
    elif a != b: r.append((ch, a, b))
    return r
A, B = plat(sys.argv[1]), plat(sys.argv[2])
tot = 0
print("# %s  vs  %s   (TOUS les champs, ports normalises)" % (sys.argv[1].split('/')[-1], sys.argv[2].split('/')[-1]))
for k in sorted(set(A) | set(B), key=str):
    if k not in A or k not in B: print("  BANC ABSENT", k); continue
    d = diff(A[k], B[k]); tot += len(d)
    print("  %-56s %s" % (str(k), "identique" if not d else "%d ecart(s)" % len(d)))
    for ch, x, y in d[:30]:
        sx, sy = repr(x)[:70], repr(y)[:70]
        print("      %-38s %s -> %s" % (ch, sx, sy))
print("TOTAL ECARTS =", tot)
