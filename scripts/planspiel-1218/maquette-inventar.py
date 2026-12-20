# PLANSPIEL-3 · 18.12.2026 — E8 (LISTE-RESTE-V2-1218 §A) : inventaire, PAR SCRIPT, de tout ce qui est inventé, figé ou simulé
# dans le Planspiel (et la couche V2E de la ville V2), avec fichier:ligne, la nature, le remplaçant et l'état de la vraie source.
# Sources du classement : ÉTUDE-3 §A.5, A.6, D.8 (reprise/etude-v2-3-1218). Lecture seule du code ; aucune donnée de prod.
# Usage : python3 -I scripts/planspiel-1218/maquette-inventar.py   → docs/plan-1217/PLANSPIEL-MAQUETTE-INVENTAR.md (+ .json)
import json, os, re, collections

WURZEL = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
MD = os.path.join(WURZEL, "docs/plan-1217/PLANSPIEL-MAQUETTE-INVENTAR.md")
JS = os.path.join(WURZEL, "docs/plan-1217/PLANSPIEL-MAQUETTE-INVENTAR.json")

# motif → nature
MUSTER = [
  ("inventé", re.compile(r"\berfunden\b|Übungswelt|Uebungswelt|Übungs-?\s?Baustelle|Baustellen? [ABC]\b(?![a-zäöü])|Vorg[aä]nge?\b.*erfunden|Montag 16:00|Mo 05:40|Mo 14\.12\.", re.I)),
  ("figé (date de copie)", re.compile(r"\b1[3-6]\.12\.(?:2026)?\b|2026-12-1[3-6]T|KW 51\s*=\s*jetzt|im Code geprüft \(15\.12\.\)|Prod 28\.11\.")),
  ("minuterie / hasard", re.compile(r"\bsetInterval\s*\(|\bsetTimeout\s*\([^)]*\b\d{4,}\b|Math\.random\s*\(")),
  ("chiffre en dur", re.compile(r"\b\d{2,4}\s+(?:Zeilen|Assistenten|Regeln sind in der Produktion|Drähte entschieden|Aufgaben \(Prod|Funktionen|Signale|Module|Ketten)\b")),
]
# fichier (préfixe) → (rôle, remplaçant, source réelle existe ?)
ERSATZ = [
  ("src/modules/planspiel1215/host/planspiel.gen.js", "ville générée (app-bauen.mjs) : embarque daten.json, stadt/schicht-*.js, katalog-1213, motor-echt",
   "lecteurs innen (lesen/innen/zuordnung.gen.json) + quartiers E5 (PLANSPIEL-2) + fil E3 ; sinon « nicht gelesen »", "en partie (1 327 éléments servis par un lecteur innen)"),
  ("src/modules/planspiel1215/host/appDaten.jsx", "relecture des dossiers toutes les 60 s", "pouls E1/E2 (sonnette app_state_rt, regroupé 2 s) ; 60 s = filet seulement", "oui (E1/E2 lancés)"),
  ("src/modules/planspiel1215/host/", "hôte (lit la maquette à l'affichage)", "PL.appLeben() / lecteurs innen", "en partie"),
  ("docs/planspiel-1215/daten.json", "Übungswelt (chaîne, 3 Baustellen, Abläufe, signaux)", "lectures réelles (gares O3, projets, dossiers) + quartiers V2 (E5)", "en partie"),
  ("docs/planspiel-1215/adapter.js", "adaptateur du monde factice fixe", "lecteurs lesen/** (contrat innen)", "oui"),
  ("docs/planspiel-1215/katalog-1213.json", "copie du catalogue du 13.12.", "lesen/ablaeufeV2_1216.gen.json / zwilling_katalog_stand lu", "oui"),
  ("docs/planspiel-1215/stadt/motor-echt.gen.js", "copie des fonctions pures du 15.12.", "modules purs de l'app importés par les lecteurs", "oui"),
  ("docs/planspiel-1215/stadt/schluessel.gen.json", "clés lues le 15.12.", "schalterAn / carte des clés lue", "oui (déjà dans l'app)"),
  ("docs/planspiel-1215/stadt/schicht-zeit.js", "calendrier figé « KW 51 = jetzt »", "heute réel passé par l'hôte (lesen/innen/kw.js)", "oui"),
  ("docs/planspiel-1215/stadt/", "couches figées de l'ancienne ville 3D (phrases, entités inventées)", "un bâtiment par objet réel (E5) ; relations réelles ; sinon « nicht gelesen »", "non (E5)"),
  ("docs/planspiel-1215/plan/p1a-korrektur.js", "corrections de texte à la main du 15.12.", "phrase lue (catalogue, carte des clés) ou description sans quantité", "oui"),
  ("docs/planspiel-1215/plan/", "plan de la ville (arcs, histoires sur l'Übungswelt)", "arcs des relations réelles ; histoires rejouées depuis le fil E3", "non (E3)"),
  ("docs/planspiel-1215/", "sources de la maquette", "voir ligne du fichier", "—"),
  ("src/modules/planspiel1215/lesen/fiche.gen.json", "relevé figé V23 des fiches (nettoyé par hilfe/ficheSaeubern.js)", "lecteur innen de l'élément (zuordnung.gen.json), clé planspiel:ohne_maquette_1218", "oui pour 1 327 / 1 412"),
  ("src/modules/v2/ansicht/stadt/", "couche V2E « Baustellen A·B·C (erfunden) » (hors Planspiel)", "verdicts réels anschlussLesen (concept:v2_echte_daten_1217)", "oui (clé AUS)"),
  ("src/modules/v2/ansicht/tranche172.js", "données de la tranche 17.2 inventées (hors Planspiel)", "anschlussLesen", "oui (clé AUS)"),
]
ZIELE = ["src/modules/planspiel1215/host", "docs/planspiel-1215/adapter.js", "docs/planspiel-1215/daten.json", "docs/planspiel-1215/plan",
         "docs/planspiel-1215/stadt", "src/modules/planspiel1215/lesen", "src/modules/v2/ansicht/stadt", "src/modules/v2/ansicht/tranche172.js"]
AUSSER = re.compile(r"/__tests__/|\.test\.|/node_modules/|/audit/|/rapports/|ficheSaeubern\.js$|/lesen/innen/")

def dateien():
    for z in ZIELE:
        p = os.path.join(WURZEL, z)
        if os.path.isfile(p): yield z; continue
        for d, _, fs in os.walk(p):
            for f in sorted(fs):
                r = os.path.relpath(os.path.join(d, f), WURZEL)
                if AUSSER.search(r) or not re.search(r"\.(m?js|jsx|json)$", f): continue
                yield r

def ersatz(r):  # noqa
    for pre, rolle, wer, quelle in ERSATZ:
        if r.startswith(pre): return rolle, wer, quelle
    return "—", "—", "—"

# copies figées ENTIÈRES (un endroit par fichier : c'est le fichier lui-même qui est la copie)
GANZ = [
  ("docs/planspiel-1215/katalog-1213.json", "figé (copie du 13.12.)", "1 535 lignes du catalogue copiées le 13.12. (fiches de ligne, p4-blatt.js)"),
  ("docs/planspiel-1215/zahlen-register.json", "figé (copie du 13.12.)", "84 chiffres « d'or » du registre 1215"),
  ("docs/planspiel-1215/element-motor.json", "figé (relevé)", "éléments → fichier/fonction de l'app au moment du relevé"),
  ("docs/planspiel-1215/stadt.json", "figé (généré)", "rôles, objectifs, « last » des profils (stadt-daten.mjs)"),
]
ERSATZ[:0] = [
  ("docs/planspiel-1215/katalog-1213.json", "copie du catalogue du 13.12.", "lesen/ablaeufeV2_1216.gen.json / zwilling_katalog_stand lu", "oui"),
  ("docs/planspiel-1215/zahlen-register.json", "registre des chiffres du 13.12.", "lecteurs O3 (gares) / « nicht gelesen »", "en partie"),
  ("docs/planspiel-1215/element-motor.json", "relevé élément → code", "lesen/innen/zuordnung.gen.json (élément → lecteur)", "oui"),
  ("docs/planspiel-1215/stadt.json", "profils de la ville (généré)", "lesen/innen/profil/** (intérieur des 16 profils)", "oui"),
]
treffer = []
for r, art, text in GANZ:
    if os.path.exists(os.path.join(WURZEL, r)):
        rolle, wer, quelle = ersatz(r)
        treffer.append({"datei": r, "zeile": None, "art": art, "text": text, "rolle": rolle, "ersatz": wer, "quelle": quelle})
for r in sorted(set(dateien())):
    rolle, wer, quelle = ersatz(r)
    if r.endswith("fiche.gen.json"):
        d = json.load(open(os.path.join(WURZEL, r)))
        el = d.get("elemente", {})
        n = sum(1 for e in el.values() if any(m.search(json.dumps(e, ensure_ascii=False)) for _, m in MUSTER[:2]))
        treffer.append({"datei": r, "zeile": None, "art": "figé (relevé V23)", "text": f"{len(el)} fiches figées, dont {n} portent un mot de l'Übungswelt ou une date de copie",
                        "rolle": rolle, "ersatz": wer, "quelle": quelle})
        continue
    with open(os.path.join(WURZEL, r), encoding="utf-8", errors="replace") as fh:
        for i, zeile in enumerate(fh, 1):
            for art, m in MUSTER:
                x = m.search(zeile)
                if x:
                    a = max(0, x.start() - 50)
                    treffer.append({"datei": r, "zeile": i, "art": art, "text": zeile[a:a + 140].strip().replace("|", "¦"),
                                    "rolle": rolle, "ersatz": wer, "quelle": quelle})
                    break

json.dump({"_quelle": "scripts/planspiel-1218/maquette-inventar.py", "anzahl": len(treffer), "treffer": treffer}, open(JS, "w"), ensure_ascii=False, indent=1)
proDatei = collections.OrderedDict()
for t in treffer: proDatei.setdefault(t["datei"], []).append(t)
arten = collections.Counter(t["art"] for t in treffer)
host = [d for d in proDatei if d.startswith("src/modules/planspiel1215/host/") or d.startswith("docs/planspiel-1215/")]
L = ["# Planspiel — inventaire de la maquette (E8, généré)", "",
     "Généré par `scripts/planspiel-1218/maquette-inventar.py` (ne pas éditer). Classement d'après ÉTUDE-3 §A.5, A.6, D.8.", "",
     f"**{len(treffer)} endroits** dans {len(proDatei)} fichiers : " + ", ".join(f"{a} {n}" for a, n in arten.most_common()) + ".", "",
     f"Endroits dans `host/**` ou `docs/planspiel-1215/**` (chez PLANSPIEL, à son accord) : **{sum(len(proDatei[d]) for d in host)}** dans {len(host)} fichiers.", "",
     "## Par fichier", "", "| Fichier | Endroits | Ce que c'est | Remplaçant | Vraie source déjà là ? |", "|---|---:|---|---|---|"]
for d, l in proDatei.items():
    L.append(f"| `{d}` | {len(l)} | {l[0]['rolle']} | {l[0]['ersatz']} | {l[0]['quelle']} |")
L += ["", "## Endroit par endroit", "", "| fichier:ligne | Nature | Extrait |", "|---|---|---|"]
for t in treffer:
    loc = f"`{t['datei']}:{t['zeile']}`" if t["zeile"] else f"`{t['datei']}`"
    L.append(f"| {loc} | {t['art']} | {t['text'][:120]} |")
open(MD, "w").write("\n".join(L) + "\n")
print(len(treffer), dict(arten), {d: len(l) for d, l in proDatei.items()})
