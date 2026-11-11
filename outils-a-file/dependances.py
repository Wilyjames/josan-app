#!/usr/bin/env python3
"""dependances.py : qui DEPEND de qui dans la file du 32.

B depend de A si un fichier touche par B IMPORTE un fichier qu'A AJOUTE.
C'est le piege de rev-ma-design (il importait ln/maDigital.js, ajoute par rev-ln :
rev-ln sorti, rev-ma-design casse au build). Deux wagons peuvent n'avoir AUCUN
fichier commun et se tenir quand meme.

On resout le chemin d'import RELATIVEMENT au fichier importateur. Comparer les
noms de base donne des faux positifs grossiers : _welt.js et _bank.mjs existent
dans plusieurs dossiers de bancs, et on croit alors que chaque lot M2 depend des
deux autres.
"""
import os, re, subprocess, sys, posixpath

BASE = "fddbebab1e"
WAGONS = [
    ("r28","37d6294bc6"), ("c-antraege2","c2f5b6f124"), ("rev-rechte","ca7709ef22"),
    ("s-realtime","0f0abbcc77"), ("u-app2","4f40f5414e"), ("s-komm","32b85295b7"),
    ("s-index","c73efe93d0"), ("rev-notifications","81237a0a5d"), ("rev-todo","25e755ef63"),
    ("rev-verlauf","2af3435417"), ("rev-ln","26d9fa1e88"), ("lot-d","ae368f2b0b"),
    ("l-woche","c57aaf068d"), ("rev-fuhrpark","24cf919747"), ("lot-h","e6b35ddcbc"),
    ("rev-ma-design","7a09d56683"),
]
SRC = re.compile(r"\.(js|jsx|mjs)$")
IMP = re.compile(r"""(?:from|import|require\()\s*["']((?:\.|/)[^"']+)["']""")
EXT = ["", ".js", ".jsx", ".mjs", "/index.js", "/index.jsx", "/index.mjs"]

def git(*a):
    return subprocess.run(["git"]+list(a), capture_output=True, text=True).stdout

ajoute, touche = {}, {}
for n, h in WAGONS:
    mb = git("merge-base", BASE, h).strip()
    if not mb: continue
    ajoute[n] = {f for f in git("diff","--name-only","--diff-filter=A",mb,h).split("\n") if SRC.search(f or "")}
    touche[n] = {f for f in git("diff","--name-only",mb,h).split("\n") if SRC.search(f or "")}

prop = {}                                   # chemin ajoute -> wagon
for n, fs in ajoute.items():
    for f in fs: prop.setdefault(f, n)
print("  fichiers source AJOUTES par un wagon : %d (dont %d distincts)"
      % (sum(len(v) for v in ajoute.values()), len(prop)))

paires = {}
for nB, _h in WAGONS:
    hB = dict(WAGONS)[nB]
    for f in sorted(touche.get(nB, ())):
        src = git("show", "%s:%s" % (hB, f))
        if not src: continue
        for spec in set(IMP.findall(src)):
            if not spec.startswith("."): continue      # paquets npm : hors sujet
            cible = posixpath.normpath(posixpath.join(posixpath.dirname(f), spec))
            for e in EXT:
                c = cible + e
                nA = prop.get(c)
                if nA and nA != nB:
                    paires.setdefault((nB, nA), []).append((f, c))
                    break

print("\n=== DEPENDANCES REELLES (chemins resolus) ===")
if not paires:
    print("  aucune")
for (nB, nA), ex in sorted(paires.items(), key=lambda kv: (-len(kv[1]), kv[0])):
    f, c = ex[0]
    print("  %-16s a besoin de %-16s : %d import(s), p.ex. %s -> %s" % (nB, nA, len(ex), f, c))
