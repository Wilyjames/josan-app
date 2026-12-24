#!/usr/bin/env python3
"""RECETTE (compte 4) · 24.12.2026 — compare deux passages d'inventar.mjs : python3 inventar-vergleich.py <avant.jsonl> <après.jsonl> [sortie.md]
Pour chaque titre, onglet, colonne, bouton, champ et texte visible AVANT (page fermée) : là · descendu · fermé (un clic) · dans un autre onglet · sur une autre page · parti.
Les nombres, dates et noms propres du monde inventé sont masqués ; un mot qui a changé compte comme « parti » : c'est à relire à la main."""
import sys, json, re, collections
def lade(f): return {(x["p"], x["b"], x["seite"]): x for x in map(json.loads, open(f, encoding="utf8")) if "zu" in x}
def norm(s): return re.sub(r"[^a-zäöüß# ]+", " ", re.sub(r"\d+([.,:]\d+)*", "#", s.lower())).split()
def key(s): return " ".join(norm(s))
A, B = lade(sys.argv[1]), lade(sys.argv[2])
aus = open(sys.argv[3], "w", encoding="utf8") if len(sys.argv) > 3 else sys.stdout
ueberall = collections.defaultdict(set)
for k, x in B.items():
    for t in [x["auf"]] + [v["auf"] for v in x["tabs"].values() if "auf" in v]:
        for e in t["v"]: ueberall[key(e[1])].add(k[2])
summe = collections.Counter(); zeilen = []
def vergleiche(k, ort, za, zb, xb):
    v = {}; 
    for e in zb["zu"]["v"]: v.setdefault(key(e[1]), e)
    auf = {key(e[1]) for e in zb["auf"]["v"]} | {key(e[1]) for e in zb["auf"]["z"]} | {key(e[1]) for e in zb["zu"]["z"]}
    tabs = {key(e[1]): t for t, y in xb["tabs"].items() if "auf" in y for e in y["auf"]["v"]}; tabs.update({key(e[1]): "erster Reiter" for e in xb["auf"]["v"]}) if ort else None
    da = set(); ganz = " ".join(sorted(v))
    ha, hb = max(za["zu"]["h"], 1), max(zb["zu"]["h"], 1)
    for e in za["zu"]["v"]:
        s = key(e[1])
        if s in da or len(s) < 3 or not re.search("[a-zäöü]{3}", s): continue
        da.add(s)
        if s in v:
            y0, y1 = e[2], v[s][2]
            st = "descendu" if y1 - y0 > 900 and y1 > 1.8 * max(y0, 300) else "là"
            z = f"{y0} → {y1}"
        elif len(s) > 12 and s in ganz: st, z = "là", ""
        elif s in auf: st, z = "fermé", ""
        elif s in tabs: st, z = "autre onglet", tabs[s]
        elif s in ueberall: st, z = "autre page", ", ".join(sorted(ueberall[s])[:3])
        else: st, z = "parti", ""
        summe[st] += 1
        if st != "là": zeilen.append((k, ort, st, e[0], e[1], e[2], e[3], z))
for k, a in A.items():
    b = B.get(k)
    if not b: zeilen.append((k, "", "parti", "page", "toute la page", 0, 0, "")); continue
    vergleiche(k, "", a, b, b)
    for t, y in a["tabs"].items():
        if "zu" not in y: continue
        z = next((w for n, w in b["tabs"].items() if key(n) == key(t) and "zu" in w), None)
        if z: vergleiche(k, t, y, z, b)
        elif not any(key(n) == key(t) for n in b["tabs"]) and key(t) not in {key(e[1]) for e in b["zu"]["v"]}: zeilen.append((k, t, "parti", "onglet entier", t, 0, 0, ""))
json.dump(zeilen, open((sys.argv[3] if len(sys.argv) > 3 else "/tmp/inventar") + ".json", "w", encoding="utf8"), ensure_ascii=False)
print(dict(summe), len(zeilen), file=aus)
