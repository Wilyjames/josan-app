"""Aufruf : python3 -I dokumente.py <rejeu-apres.json> <nachweise.json> <dokumente.json> [<datev.json>]
dokumente.json = Liste von Einträgen mit `quelle_art` :
  "nachweis"           je Person der JÜNGSTE Lohnnachweis (Monat, dann intern vor extern, dann Blatt ohne « (n) »)
  "datev-abrechnung" | "datev-lohnjournal" | "datev-mindestlohn"   je Person (PNr.) und Monat, aus datev.json, unverändert
Die Zusammenführung je Person (jüngster verlässlicher Wert je Feld) macht scripts/ln-dokumente/personen.mjs
(zusammenfuehren), die auch scripts/ln-parameter-abgleich.mjs benutzt — hier wird nichts gemischt."""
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
        best[k] = (neu, dict(quelle_art="nachweis", name=k, monat=z["monat"], monat_unsicher=z.get("monatUnsicher", False), vertrag=s["vertrag"], soll=z["soll"],
                             grundlohn=z["G"] or None, zusaetze=z["zusaetze"], azkNeu=azk.get("AZK NEU"), stand=s["stand"], quelle=z["blatt"]))
out = [v[1] for v in best.values()]
datev = json.load(open(sys.argv[4])) if len(sys.argv) > 4 else []
out += [{k: v for k, v in r.items() if k != "datei"} for r in datev]
json.dump(out, open(sys.argv[3], "w"), ensure_ascii=False, indent=1)
print(f"dokumente: {len(best)} Nachweis-Personen + {len(datev)} DATEV-Datensätze = {len(out)} Einträge")
