#!/usr/bin/env python3
# VITESSE 1218 — le tableau AVANT/APRÈS (markdown) depuis les sorties JSON de messen.mjs, mêmes lignes, gain chiffré.
#   python3 scripts/vitesse-1218/tabelle.py <avant-390.json> <apres-390.json> <avant-1280.json> <apres-1280.json>
import json, sys
a390, p390, a1280, p1280 = [json.load(open(f)) for f in sys.argv[1:5]]
def s(ms): return "—" if ms is None else f"{ms/1000:.1f} s".replace(".", ",")
def d(a, b, unit="s"):
    if a is None or b is None: return ""
    x = b - a
    if unit == "s": return (f" ({'+' if x > 0 else '−'}{abs(x)/1000:.1f} s)").replace(".", ",")
    return f" ({'+' if x > 0 else '−'}{abs(x)} {unit})"
ROWS = [
  ("Connexion : formulaire affiché", lambda z: z["anmeldung"]["formular_ms"], "s"),
  ("Connexion : LCP", lambda z: z["anmeldung"]["lcp_ms"], "s"),
  ("Connexion : interaction possible", lambda z: z["anmeldung"]["interaktiv_ms"], "s"),
  ("Connexion : JS reçu (Ko, préchargement de l'app compris)", lambda z: z["anmeldung"]["js_kb"], "Ko"),
  ("Connexion : tâches longues (somme)", lambda z: z["anmeldung"]["lange"]["summe"], "s"),
  ("Après connexion : menu affiché", lambda z: z["start"]["menue_ms"], "s"),
  ("Après connexion : fin de la vague de démarrage", lambda z: z["start"].get("welle_ende_ms"), "s"),
  ("Après connexion : requêtes de la vague", lambda z: z["start"].get("req_n_welle"), "req"),
  ("Après connexion : JS de la vague (Ko)", lambda z: z["start"].get("js_kb_welle"), "Ko"),
  ("Après connexion : calme (3 s sans requête ni requête ouverte)", lambda z: z["start"]["ruhe_ms"], "s"),
  ("Après connexion : tâches longues (somme)", lambda z: z["start"]["lange"]["summe"], "s"),
  ("Wochenplan : ouverture (plafond 90 s)", lambda z: z["schirme"][0]["ms"], "s"),
  ("Wochenplan : tâches longues (somme)", lambda z: z["schirme"][0]["lange"]["summe"], "s"),
  ("Lage (Leitstand, Mein Zwilling, Planspiel, V2) : ouverture (plafond 90 s)", lambda z: z["schirme"][1]["ms"], "s"),
  ("Lage : tâches longues (somme)", lambda z: z["schirme"][1]["lange"]["summe"], "s"),
]
print("| mesure | 390 avant | 390 après | 1280 avant | 1280 après |\n|---|---|---|---|---|")
for name, f, u in ROWS:
    cells = []
    for a, b in ((a390, p390), (a1280, p1280)):
        va, vb = f(a), f(b)
        fmt = s if u == "s" else (lambda v: "—" if v is None else str(v))
        cells += [fmt(va), fmt(vb) + d(va, vb, u if u != "s" else "s")]
    print(f"| {name} | " + " | ".join(cells) + " |")
