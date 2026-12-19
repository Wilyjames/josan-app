# C 19.12.2026 (3) — Folge von reancrer-1219b.py : A53-3 (c0b0b26225, fix:v2_a53_rueckweg_1219) ersetzt in EinZustand.jsx den
# Import von v2A53An aus v2/a53/schalter.js durch einen lokalen Leser (schalterAn("fix:v2_a53_rueckweg_1219") aus lib/schalterKarte.js),
# zeilenneutral (102 Zeilen). Nachgelesen : nur der Befund wird berichtigt, keine Tranche verschoben. Danach : zusammenfuehren.mjs.
# Keine Datei der Paie gelesen. Usage (Wurzel des Repos) : python3 -I docs/ablaeufe-1216/dissection/d5bis/einzustand-a53-3-1219.py
import json
P = "docs/ablaeufe-1216/dissection/d5bis/lot-04.registre.json"
F = "src/modules/zwillingRegler/conceptReste/EinZustand.jsx"
ALT = "Leser v2A53An aus v2/a53/schalter.js"
NEU = "Leser v2A53An lokal seit A53-3 (c0b0b26225) : schalterAn(\"fix:v2_a53_rueckweg_1219\") aus lib/schalterKarte.js, try/catch → false (vorher Import aus v2/a53/schalter.js)"
src = open(F, encoding="utf-8").read()
assert 'schalterAn("fix:v2_a53_rueckweg_1219") === true' in src and "v2/a53/schalter.js" not in src, "EinZustand.jsx : A53-3 nicht wie gelesen"
raw = open(P, encoding="utf-8").read()
j = json.loads(raw); e = j["fichiers"][F]
n = sum(c.count(ALT) for (_, _, c) in e["tranches"])
assert n == len(e["tranches"]) == 2, f"erwartet 2 Tranchen mit dem alten Befund, gefunden {n}"
assert raw.count(json.dumps(ALT, ensure_ascii=False)[1:-1]) == n, "nur in EinZustand.jsx"
neu = raw.replace(json.dumps(ALT, ensure_ascii=False)[1:-1], json.dumps(NEU, ensure_ascii=False)[1:-1])
json.loads(neu); open(P, "w", encoding="utf-8").write(neu)
print("berichtigt :", n, "Tranchen")
