#!/usr/bin/env python3
"""RECETTE (compte 4) · 24.12.2026 — compare deux passages de links.mjs : python3 links-vergleich.py <avant.jsonl> <après.jsonl>
Même bouton, même page, même profil : mène-t-il au même endroit ? « nichts » = le clic n'a rien fait de visible."""
import sys, json, re
def lade(f): return {(x["p"], x["b"], x["seite"]): {z[0]: z[1:] for z in x["zeilen"]} for x in map(json.loads, open(f, encoding="utf8")) if "zeilen" in x}
A, B = lade(sys.argv[1]), lade(sys.argv[2]); gleich = 0
def ziel(z): return (re.sub(r"[/-]?#.*|/kw.*", "", z[0]), bool(len(z) > 1 and z[1]))
for k in A:
    b = B.get(k)
    if b is None: print("PAGE FEHLT", k); continue
    for n, z in A[k].items():
        if n not in b: continue
        w = b[n]
        if ziel(z) == ziel(w) and (z[-1] == "nichts") == (w[-1] == "nichts"): gleich += 1; continue
        print("/".join(map(str, k)), "|", n, "|", z[0], (z[1] if len(z) > 1 else "")[:50], z[-1] if z[-1] == "nichts" else "", "→", w[0], (w[1] if len(w) > 1 else "")[:50], w[-1] if w[-1] == "nichts" else "")
print("gleich", gleich)
print("jetzt ohne Wirkung:")
for k, l in B.items():
    for n, z in l.items():
        if z[-1] == "nichts" or z[0].startswith("FEHLER"): print("  ", "/".join(map(str, k)), "|", n, "|", z[0][:80], "| vorher:", (A.get(k, {}).get(n) or ["nicht da"])[0], (A.get(k, {}).get(n) or [""])[-1])
