# PLANSPIEL-3 · 18.12.2026 — LOT 10 : LA table unique du Planspiel (ordre COORD) : les 1 412 éléments → un intérieur
# précis (domaene, leser, anker, filter|ziel, hinweis) ou « kein Inneres (<raison>) ». C'est la table que l'hôte branche.
# Règle de la Chefin : « chaque élément est un Planspiel en lui-même ».
# Entrées : rows.json = le classement de scripts/planspiel-1218/inventar.py (PLANSPIEL-2) ; facultatif :
#   scripts/planspiel-1218/zuordnung-p2.json = { "<id>": { anker, filter|ziel, hinweis } } (PLANSPIEL-2) — il SURCHARGE.
# Sorties (générées, jamais à la main) : src/modules/planspiel1215/lesen/innen/zuordnung.gen.json et
#   docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG.md.
# Usage : python3 -I scripts/planspiel-1218/inventar.py src/modules/planspiel1215/lesen/fiche.gen.json rows.json
#         python3 -I scripts/planspiel-1218/zuordnung.py rows.json
import json, os, re, sys, collections

rows = json.load(open(sys.argv[1]))
JSON_AUS = "src/modules/planspiel1215/lesen/innen/zuordnung.gen.json"
MD_AUS = "docs/plan-1217/PLANSPIEL-INNEN-ZUORDNUNG.md"
P2_DATEI = "scripts/planspiel-1218/zuordnung-p2.json"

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
    # « Baustelle A/B/C » = noms inventés de la maquette, pas des Baustellen de l'app (PLANSPIEL, 18.12) : pas de ziel inventé,
    # le lecteur sans ziel rend l'aperçu des Baustellen de la KW (le bureau choisit)
    if k.startswith("bs."): return ziel("B", "objekte", hinweis="Übersicht der Baustellen der KW (die Stadt zeigt hier ein Beispiel)")
    if code == "B": return ziel("B", "objekte", hinweis="die Baustelle des Elements")
    if k in ("g2", "g3"): return ziel("WP", "objekte", filter={"art": "schicht"})
    if k.startswith("g4") or k.startswith("g5"): return ziel("TB", "objekte", filter={"art": "ln"})
    if k == "g1": return ziel("PJ", "objekte", filter={"art": "projekt"})
    if k == "lv": return ziel("PJ", "objekte", filter={"art": "projekt"}, hinweis="LV : Verbrauch nicht gelesen, Projekt und Schichten der Woche")
    if code == "MA": return ziel("MA", "objekte", hinweis="der Mitarbeiter, den man öffnet (selbst = « Du »)")
    if code == "KO": return ziel("KO", "objekte", filter={"art": "faden"})
    return ziel(code, "stand")   # vue d'ensemble de l'intérieur du domaine


# ---- intérieurs de PLANSPIEL-2 ----
DOM.update({
 "K": ("kraftstoff", "kraftstoff.js", "lesenInnenKraftstoff"), "F": ("fuhrpark", "fuhrpark.js", "lesenInnenFuhrpark"),
 "M": ("material", "material.js", "lesenInnenMaterial"), "SG": ("signale", "signale.js", "lesenInnenSignale"),
 "RE": ("finanzen", "finanzen.js", "lesenInnenFinanzen"), "ST": ("finanzen", "finanzen.js", "lesenInnenFinanzen"),
 "ZW": ("zwilling", "zwilling.js", "lesenInnenZwilling"),
})
P3 = {"U", "FG", "A", "B", "MA", "PR", "WP", "TB", "PJ", "QM", "VW", "KO"}
# zwilling.js#FAMILIEN : famille → quartier (le ziel de lesenInnenZwilling est la famille ou son quartier)
FAMILIEN_QUARTIER = {"org.sinne", "org.haende", "org.stimme", "org.gedaechtnis", "org.sim", "org.voraus", "org.vorschlag",
                     "zw.tuerme", "netz", "kat", "ort.zeit", "ort.umsetzung", "rk.stoerung", "ort.fenster", "ort.kanal"}

def generisch(k, code):
    if k.startswith("sig."): return ziel(code, "signale", filter={"code": k[4:]})
    if k.startswith("mod."): return ziel(code, "objekte", filter={"ansicht": k[4:]})
    if re.match(r"^(abl|dossier|kette)\.", k): return ziel(code, "ablaeufe", filter={"element": k})
    return ziel(code, "stand")

# remarques du classement de PLANSPIEL-2 (en français) → texte allemand pour l'hôte ; inconnue → aucune remarque
HINWEIS_DE = {
 "factures et recettes seulement (Kosten, Defizit, Eingangsrechnungen : non lus)": "nur Rechnungen und Erlöse (Kosten, Defizit, Eingangsrechnungen: nicht gelesen)",
 "fiche seule": "nur die Fiche (kein Haus in der Stadt)",
 "partiel : ADAC non lu": "teilweise: ADAC nicht gelesen",
 "partiel : Fahrten non lues": "teilweise: Fahrten nicht gelesen",
 "partiel : Führerscheine non lus (données personnelles)": "teilweise: Führerscheine nicht gelesen (persönliche Daten)",
 "partiel : Kfz-Kosten non lues": "teilweise: Kfz-Kosten nicht gelesen",
 "partiel : documents du véhicule non lus": "teilweise: Fahrzeugdokumente nicht gelesen",
 "partiel : Versicherungen non lues": "teilweise: Versicherungen nicht gelesen",
 "partiel : PSA-Kleidung non lue": "teilweise: PSA-Kleidung nicht gelesen",
}
def hinweis_aus(dienst):
    h = dienst.split(" — ", 1)[1] if " — " in (dienst or "") else None
    return HINWEIS_DE.get(h) if h else None

zeilen = {r[0]: r for r in rows}
p2 = json.load(open(P2_DATEI)) if os.path.exists(P2_DATEI) else {}
aus = {}
# 1) tout ce qui n'est pas Zwilling
for k, name, typ, heim, code, dienst, status in rows:
    if code == "PAIE": aus[k] = {"keinInneres": "kein Inneres (Lohn)"}; continue
    if status == "KEIN":   # décision de PLANSPIEL-2 (inventar.py) : raison traduite, jamais servi
        aus[k] = {"keinInneres": "kein Inneres (Lohn)" if re.search(r"lohn", dienst, re.I) else
                  "kein Inneres (persönliches Dokument)" if re.search(r"persönlich", dienst, re.I) else "kein Inneres (gesperrt)"}; continue
    if status == "MANQUE": aus[k] = {"keinInneres": "kein Inneres (keine Quelle in der App)"}; continue
    if code == "ZW": continue
    if code in P3:
        z = zuordnen(k, name, code)
        if "keinInneres" not in z and ABWESENHEIT.search(k): z["hinweis"] = HINWEIS_ABWESEND
    else:
        z = generisch(k, code)
        if LOHN.search(k): z = {"keinInneres": "kein Inneres (Lohn)"}
        elif hinweis_aus(dienst): z["hinweis"] = hinweis_aus(dienst)
    aus[k] = z
# 2) Zwilling : la famille (quartier) de l'élément, sinon l'univers de sa maison, sinon kein Inneres
for k, name, typ, heim, code, dienst, status in rows:
    if code != "ZW": continue
    if LOHN.search(k): aus[k] = {"keinInneres": "kein Inneres (Lohn)"}; continue
    if k in FAMILIEN_QUARTIER: aus[k] = ziel("ZW", "objekte", ziel=k); continue
    if heim in FAMILIEN_QUARTIER: aus[k] = ziel("ZW", "objekte", ziel=heim, filter={"element": k}); continue
    h = aus.get(heim)
    if h and "keinInneres" not in h and h["domaene"] != "zwilling":
        z = {kk: vv for kk, vv in h.items() if kk not in ("filter", "hinweis")}
        z["filter"] = {"element": k}; z["hinweis"] = f"im Haus {heim}"
        aus[k] = z; continue
    if status == "NK": aus[k] = {"keinInneres": "kein Inneres (kein Haus in der Stadt, nur die Fiche)"}; continue
    aus[k] = {"keinInneres": "kein Inneres (keine Familie des Zwillings)"}
# 2b) l'intérieur Signale depuis la ville (COORD 18.12 23:14 ; PLANSPIEL-2 : « la vue est prévue depuis la Lage, ort.kanal ») :
#     aucune maison ne l'ouvrait (les sig.* n'ont pas de maison dessinée). ort.kanal ouvre l'aperçu des Signale de la KW ;
#     Kommunikation reste ouvert par org.stimme.
STADT_SIGNALE = "ort.kanal"
if STADT_SIGNALE in aus and "keinInneres" not in aus[STADT_SIGNALE]:
    aus[STADT_SIGNALE] = ziel("SG", "objekte", hinweis="Lage: die Signale der Woche")
# 2c) chaque Signal de la ville ouvre l'intérieur Signale, filtré sur SON type (ordre du Chef « tous les Signale visibles »,
#     COORD 19.12 ; PLANSPIEL-2). Le type vient du plan V2 (src/modules/signale1216/signalPlan.js, lu tel quel) : le même
#     type, sinon le type V2 qui le remplace (sa liste « vorher » nomme « regel:<code> » ou « glocke:<code> »). Rien d'inventé :
#     un signal sans type V2 garde son intérieur de domaine ; la paie et l'absence gardent leur règle (jamais le motif).
def signal_plan(datei="src/modules/signale1216/signalPlan.js"):
    q = open(datei, encoding="utf-8").read()
    i = q.index("export const SIGNALE = Object.freeze([")
    k = q[i:q.index("\n]);", i)]
    typen, vorher = set(), {}
    for teil in re.split(r"\n\s*T\(", k)[1:]:
        m = re.match(r'\s*"([a-z0-9_]+)"', teil)
        if not m: continue
        typ = m.group(1); typen.add(typ)
        v = re.search(r"vorher:\s*\[([^\]]*)\]", teil)
        for alt in (re.findall(r'"(?:regel|glocke):([a-z0-9_]+)"', v.group(1)) if v else []): vorher.setdefault(alt, set()).add(typ)
    return typen, vorher
SIG_TYPEN, SIG_VORHER = signal_plan()
PAIE_SIG = re.compile(r"lohn|vorschuss|gehalt", re.I)
for k in sorted(aus):
    if not k.startswith("sig.") or "keinInneres" in aus[k] or ABWESENHEIT.search(k): continue
    c = k[4:]
    typ = c if c in SIG_TYPEN else (sorted(SIG_VORHER[c])[0] if len(SIG_VORHER.get(c, ())) == 1 else None)
    if not typ or PAIE_SIG.search(typ): continue
    aus[k] = ziel("SG", "objekte", filter={"element": f"sig.{typ}", "code": typ},
                  hinweis="Signal der Stadt" if typ == c else "Signal der Stadt (im Signal-Plan V2 abgelöst)")
# 2d) les 5 signaux SANS Ablauf (fenêtre P, 19.12) : chacun a SON lecteur (lesen/innen/signalOhneAblauf.js#LESER_JE_TYP, lu tel
#     quel), ancre « signale », filtre sur son code. Ces types (bg_anzeige_frist, push_fehlt, kv_spiegel_fehler, dauerauftrag, nachricht)
#     ne sont pas (encore) des éléments de la ville : la règle ne s'applique qu'à un « sig.<type> » présent dans la fiche.
def leser_ohne_ablauf(datei="src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"):
    if not os.path.exists(datei): return {}
    q = open(datei, encoding="utf-8").read()
    m = re.search(r"LESER_JE_TYP\s*=\s*Object\.freeze\(\{([^}]*)\}\)", q)
    return dict(re.findall(r'([a-z0-9_]+):\s*"(signalInnen[A-Za-z0-9]+)"', m.group(1))) if m else {}
LESER_OHNE_ABLAUF = leser_ohne_ablauf()
for k in sorted(aus):
    if k.startswith("sig.") and k[4:] in LESER_OHNE_ABLAUF and "keinInneres" not in aus[k]:
        aus[k] = {"domaene": "signale", "datei": "lesen/innen/signale.js", "leser": LESER_OHNE_ABLAUF[k[4:]], "anker": "signale",
                  "filter": {"code": k[4:]}, "hinweis": "Signal ohne Ablauf"}
# 2e) la porte d'Anträge dans la ville (PLANSPIEL-2 → PLANSPIEL-3, 19.12 ; clé fix:planspiel_antraege_tuer_1219, AUS) :
#     aucun lieu peint n'ouvrait l'intérieur Anträge (ses 16 éléments habitent ailleurs, aucun n'est un lieu). La gare g3
#     (« Hier bestätigt der Mitarbeiter seine Schicht ») ouvre, clé AN, les Anträge de la semaine (Schichttausch, Abwesenheit :
#     l'état seulement). Le Wochenplan garde ses portes g2 et bed.gleis. AUS : l'entrée de g3 est lue comme avant, à l'octet ;
#     la variante vit HORS de « elemente », dans « tueren » (lue par host/innen.js#innenEintrag seulement si sa clé est AN).
STADT_ANTRAEGE, ANTRAEGE_TUER = "g3", "fix:planspiel_antraege_tuer_1219"
tueren = {}
if STADT_ANTRAEGE in aus and "keinInneres" not in aus[STADT_ANTRAEGE]:
    tueren[STADT_ANTRAEGE] = {"schalter": ANTRAEGE_TUER, **ziel("A", "objekte", hinweis=HINWEIS_ABWESEND)}
# 3) surcharge de PLANSPIEL-2 (ancre, filtre, ziel, hinweis) — jamais sur la paie
for k, o in p2.items():
    if k in aus and "keinInneres" not in aus[k] and isinstance(o, dict):
        aus[k].update({kk: vv for kk, vv in o.items() if kk in ("anker", "filter", "ziel", "hinweis")})

# 4) absence : partout le même avertissement, jamais le motif
for k, z in aus.items():
    if "keinInneres" not in z and ABWESENHEIT.search(k): z["hinweis"] = HINWEIS_ABWESEND

assert len(aus) == len(rows) == len(zeilen)
zaehl = collections.Counter((z.get("domaene") or "—", "kein" if "keinInneres" in z else "ja") for z in aus.values())
roh = json.dumps({"_quelle": "scripts/planspiel-1218/zuordnung.py (classement : scripts/planspiel-1218/inventar.py ; surcharge : zuordnung-p2.json)",
           "anzahl": len(aus), "elemente": dict(sorted(aus.items()))}, ensure_ascii=False, indent=1)
# « tueren » (§ 2e) sur UNE ligne, après « elemente » : le texte de « elemente » reste celui d'avant, ligne pour ligne
if tueren: roh = roh[:-2] + ',\n "tueren": ' + json.dumps(tueren, ensure_ascii=False) + "\n}"
open(JSON_AUS, "w").write(roh)
lignes = ["# PLANSPIEL — LA table élément → intérieur (LOT 10, généré)", "",
          "Généré par `scripts/planspiel-1218/zuordnung.py` (classement : `inventar.py` de PLANSPIEL-2 ; surcharge : `zuordnung-p2.json`). Ne pas éditer à la main.",
          "Fichier lu par l'hôte : `src/modules/planspiel1215/lesen/innen/zuordnung.gen.json`.", "",
          f"**{len(aus)} éléments** : {sum(1 for z in aus.values() if 'keinInneres' not in z)} vers un intérieur, {sum(1 for z in aus.values() if 'keinInneres' in z)} « kein Inneres ».", "",
          "| Intérieur | éléments servis |", "|---|---|"]
for (d, s), n in sorted(zaehl.items()):
    if s == "ja": lignes.append(f"| {d} | {n} |")
lignes += ["", "| kein Inneres : raison | éléments |", "|---|---|"]
for g, n in collections.Counter(z["keinInneres"] for z in aus.values() if "keinInneres" in z).most_common():
    lignes.append(f"| {g} | {n} |")
lignes += ["", "## Élément par élément", "", "| Élément | Intérieur | Ancre | Filtre / ziel | Remarque |", "|---|---|---|---|---|"]
for k, z in sorted(aus.items()):
    if "keinInneres" in z: lignes.append(f"| `{k}` | — | — | — | {z['keinInneres']} |"); continue
    f = json.dumps(z.get("filter"), ensure_ascii=False) if z.get("filter") else ""
    if z.get("ziel"): f = (f + " · " if f else "") + f"ziel {z['ziel']}"
    lignes.append(f"| `{k}` | {z['domaene']} | {z['anker']} | {f} | {z.get('hinweis','')} |")
open(MD_AUS, "w").write("\n".join(lignes) + "\n")
print(len(aus), dict(zaehl))
