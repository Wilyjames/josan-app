# PLANSPIEL-3 · 18.12.2026 — LOT 9 : la correspondance ÉLÉMENT PAR ÉLÉMENT des intérieurs de PLANSPIEL-3.
# Règle de la Chefin : « chaque élément est un Planspiel en lui-même » — chaque élément classé chez PLANSPIEL-3 pointe
# vers un intérieur précis (domaine + ancre + filtre), ou dit « kein Inneres : <raison> ».
# Entrées : rows.json (sortie de scripts/planspiel-1218/inventar.py de PLANSPIEL-2, le classement) ;
# Sorties (générées, jamais à la main) : src/modules/planspiel1215/lesen/innen/zuordnungP3.gen.json et
#   docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG-P3.md.
# Usage : python3 -I scripts/planspiel-1218/inventar.py src/modules/planspiel1215/lesen/fiche.gen.json rows.json
#         python3 -I scripts/planspiel-1218/p3_zuordnung.py rows.json
import json, re, sys, collections

rows = json.load(open(sys.argv[1]))
JSON_AUS = "src/modules/planspiel1215/lesen/innen/zuordnungP3.gen.json"
MD_AUS = "docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG-P3.md"

# code de l'inventaire → (domaine, fichier, fonction)
DOM = {
 "U": ("unterkunft", "unterkunft.js", "lesenInnenUnterkunft"), "FG": ("fahrgemeinschaft", "fahrgemeinschaft.js", "lesenInnenFahrgemeinschaft"),
 "A": ("antraege", "antraege.js", "lesenInnenAntraege"), "B": ("baustelle", "baustelle.js", "lesenInnenBaustelle"),
 "MA": ("mitarbeiter", "mitarbeiter.js", "lesenInnenMitarbeiter"), "PR": ("profil", "profil/index.js", "PROFIL_INNEN"),
 "WP": ("wochenplan", "wochenplan.js", "lesenInnenWochenplan"), "TB": ("berichte", "berichte.js", "lesenInnenBerichte"),
 "PJ": ("projekte", "projekte.js", "lesenInnenProjekte"), "QM": ("qm", "qm.js", "lesenInnenQm"),
 "VW": ("verwaltung", "verwaltung.js", "lesenInnenVerwaltung"), "KO": ("kommunikation", "kommunikation.js", "lesenInnenKommunikation"),
}
PROFILE = ["chefin","einsatzleiter","fahrgemeinschaft","fuhrpark","kraftstoff","lnb","lohn","master","material","mitarbeiter","projektmanager","qm","statistiker","teamleiter","unterkunft","verwaltung"]
LOHN = re.compile(r"lohn|loehne|gehalt|vorschuss|abzug|verdienst|monat_nicht_abschliessbar", re.I)
ABWESENHEIT = re.compile(r"abwesen|urlaub|krank", re.I)
HINWEIS_ABWESEND = "nur der Zustand « abwesend », nie der Grund"

def ziel(dom, anker, **kw):
    d, datei, fn = DOM[dom]
    z = {"domaene": d, "datei": f"lesen/innen/{datei}", "leser": fn, "anker": anker}
    z.update({k: v for k, v in kw.items() if v is not None})
    return z

def zuordnen(k, name, code):
    # 1) jamais : paie, santé, notation
    if LOHN.search(k) or (code != "PR" and LOHN.search(name or "")):
        return {"keinInneres": "kein Inneres (Lohn)"}
    if k == "mod.medizinisch": return {"keinInneres": "kein Inneres (Gesundheitsdaten)"}
    if k in ("mod.notation", "verh.notation_fakten"): return {"keinInneres": "kein Inneres (keine Bewertung von Personen)"}
    # 2) absences : l'état seulement
    if k.startswith("kette.abwesenheit") or k == "abl.abwesenheit_ersatz":
        return ziel("WP", "objekte", filter={"art": "schicht", "zustand": "luecke"}, hinweis=HINWEIS_ABWESEND)
    if k in ("mod.abwesenheiten", "mod.urlaubverw", "abl.urlaub_antrag", "dossier.urlaub_antrag", "sig.abwesenheit_offen", "verh.urlaub_wirkung"):
        return ziel("A", "objekte", filter={"titel": "Abwesenheit"}, hinweis=HINWEIS_ABWESEND)
    # 3) profils
    m = re.match(r"^(prof|hebel|ziel|karte|gewicht|matrix|ver)\.([a-z]+)", k)
    if code == "PR" and m:
        p = "einsatzleiter" if m.group(2) == "einsatzleitung" else m.group(2)
        if p not in PROFILE: return {"keinInneres": "kein Inneres (Profil unbekannt)"}
        anker = {"prof": "stand", "hebel": "gesten", "ziel": "stand", "karte": "objekte", "gewicht": "stand", "matrix": "stand", "ver": "objekte"}[m.group(1)]
        z = ziel("PR", anker, ziel=p)
        if p == "lohn": z["hinweis"] = "Profil Lohnbuchhaltung (profil/buchhaltung.js) : Name und Abläufe, kein Inhalt der Lohnbuchhaltung"
        if p == "mitarbeiter": z["auch"] = "lesen/innen/mitarbeiter.js"
        return z
    if code == "PR": return ziel("PR", "stand", ziel=None, hinweis="Profil nach Wahl")
    # 4) familles
    if k.startswith("sig."): return ziel(code, "signale", filter={"code": k[4:]})
    if k.startswith("mod."): return ziel(code, "objekte", filter={"ansicht": k[4:]})
    if re.match(r"^(abl|dossier|kette)\.", k): return ziel(code, "ablaeufe", filter={"element": k})
    if k.startswith("bs."): return ziel("B", "objekte", ziel=f"Baustelle {k[3:]}", hinweis="die Baustelle, die die Stadt an dieser Stelle zeigt")
    if code == "B": return ziel("B", "objekte", hinweis="die Baustelle des Elements")
    if k in ("g2", "g3"): return ziel("WP", "objekte", filter={"art": "schicht"})
    if k.startswith("g4") or k.startswith("g5"): return ziel("TB", "objekte", filter={"art": "ln"})
    if k == "g1": return ziel("PJ", "objekte", filter={"art": "projekt"})
    if k == "lv": return ziel("PJ", "objekte", filter={"art": "projekt"}, hinweis="LV : Verbrauch nicht gelesen, Projekt und Schichten der Woche")
    if code == "MA": return ziel("MA", "objekte", hinweis="der Mitarbeiter, den man öffnet (selbst = « Du »)")
    if code == "KO": return ziel("KO", "objekte", filter={"art": "faden"})
    return ziel(code, "stand")   # vue d'ensemble de l'intérieur du domaine

aus, zaehl = {}, collections.Counter()
for k, name, typ, heim, code, dienst, status in rows:
    if code not in DOM: continue
    z = zuordnen(k, name, code)
    if "keinInneres" not in z and ABWESENHEIT.search(k): z["hinweis"] = HINWEIS_ABWESEND   # toute absence : l'état seulement
    aus[k] = z
    zaehl[(DOM[code][0], "kein" if "keinInneres" in z else "ja")] += 1

json.dump({"_quelle": "scripts/planspiel-1218/p3_zuordnung.py (classement : scripts/planspiel-1218/inventar.py)", "anzahl": len(aus),
           "elemente": dict(sorted(aus.items()))}, open(JSON_AUS, "w"), ensure_ascii=False, indent=1)
json.dump  # (pas d'autre sortie JSON)

lignes = ["# PLANSPIEL-3 — correspondance élément → intérieur (LOT 9, généré)", "",
          "Généré par `scripts/planspiel-1218/p3_zuordnung.py` à partir du classement de `scripts/planspiel-1218/inventar.py` (PLANSPIEL-2). Ne pas éditer à la main.",
          "Fichier lu par l'hôte : `src/modules/planspiel1215/lesen/innen/zuordnungP3.gen.json`.", "",
          "| Intérieur | éléments servis | kein Inneres |", "|---|---|---|"]
for d in sorted({v[0] for v in DOM.values()}):
    lignes.append(f"| {d} | {zaehl[(d,'ja')]} | {zaehl[(d,'kein')]} |")
lignes += ["", "## Élément par élément", "", "| Élément | Intérieur | Ancre | Filtre / ziel | Remarque |", "|---|---|---|---|---|"]
for k, z in sorted(aus.items()):
    if "keinInneres" in z: lignes.append(f"| `{k}` | — | — | — | {z['keinInneres']} |"); continue
    f = json.dumps(z.get("filter"), ensure_ascii=False) if z.get("filter") else (z.get("ziel") or "")
    lignes.append(f"| `{k}` | {z['domaene']} | {z['anker']} | {f} | {z.get('hinweis','')} |")
open(MD_AUS, "w").write("\n".join(lignes) + "\n")
print(len(aus), dict(zaehl))
