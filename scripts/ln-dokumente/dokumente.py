"""Aufruf : python3 -I dokumente.py <rejeu-apres.json> <nachweise.json> <dokumente.json>"""
import json, sys
J = json.load(open(sys.argv[1])); N = {f"{s['file']}#{s['sheet']}": s for s in json.load(open(sys.argv[2])) if "sheet" in s}
best = {}
for z in J["zeilen"]:
    s = N[z["blatt"]]
    rang = (0 if z["grp"] == "ma" else 1, 1 if "(" in z["sheet"] else 0)
    k = z["name"].strip()
    neu = (z["monat"], -rang[0], -rang[1])
    if k not in best or neu > best[k][0]:
        azk = {kk[:9]: (v.get("v")) for kk, v in s["azk"].items()}
        best[k] = (neu, dict(name=k, monat=z["monat"], vertrag=s["vertrag"], soll=z["soll"], grundlohn=z["G"], zusaetze=z["zusaetze"], azkNeu=azk.get("AZK NEU"), stand=s["stand"], quelle=z["blatt"]))
out = [v[1] for v in best.values()]
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
print(len(out))
