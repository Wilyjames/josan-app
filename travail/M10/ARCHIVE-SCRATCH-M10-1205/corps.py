#!/usr/bin/env python3
# corps.py <refA>:<fichierA> <refB>:<fichierB> <fonction> <marque>  — compare le corps B (sans les lignes portant la marque) au corps A
import subprocess, sys, re, hashlib, difflib
def show(spec):
    return subprocess.run(["git","-C","/home/user/josan-app","show",spec],capture_output=True,text=True,check=True).stdout
def corps(txt, fn):
    # dernière définition dans le fichier
    pat = re.compile(r"create\s+(?:or\s+replace\s+)?function\s+public\."+re.escape(fn)+r"\s*\(", re.I)
    ms = list(pat.finditer(txt))
    if not ms: return None
    start = ms[-1].start()
    rest = txt[start:]
    m = re.search(r"\bas\s+(\$[A-Za-z0-9_]*\$)", rest)
    tag = m.group(1)
    b0 = m.end()
    b1 = rest.index(tag, b0)
    head = rest[:m.start()]
    return head, rest[b0:b1]
a, b, fn, marque = sys.argv[1:5]
ha, ca = corps(show(a), fn); hb, cb = corps(show(b), fn)
la = ca.split("\n"); lb = cb.split("\n")
lb_sans = [l for l in lb if marque not in l]
n_marq = len(lb) - len(lb_sans)
print(f"{fn}: A={len(la)} lignes, B={len(lb)} lignes dont {n_marq} marquées « {marque} »")
print(" en-tête identique :", re.sub(r"\s+"," ",ha.strip()) == re.sub(r"\s+"," ",hb.strip()))
if re.sub(r"\s+"," ",ha.strip()) != re.sub(r"\s+"," ",hb.strip()):
    print("  A:", re.sub(r"\s+"," ",ha.strip())[:400]); print("  B:", re.sub(r"\s+"," ",hb.strip())[:400])
same = la == lb_sans
print(" corps B sans marque == corps A À L'OCTET :", same, hashlib.md5("\n".join(la).encode()).hexdigest(), hashlib.md5("\n".join(lb_sans).encode()).hexdigest())
if not same:
    for d in list(difflib.unified_diff(la, lb_sans, "A", "B-sans-marque", lineterm="", n=0))[:60]: print("   ", d[:300])
if len(sys.argv) > 5:
    print(" --- lignes marquées :")
    for i,l in enumerate(lb):
        if marque in l: print(f"   {i+1}: {l[:330]}")
