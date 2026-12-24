# C2-ROUGES-SUITE 23.12.2026 (réunion h97b + h98) — treize fichiers neufs LUS en entier, les écritures et lectures neuves, inscrits.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/nachtrag-1223h.py, puis les cinq assembleurs.
import json, re, subprocess
D = "docs/ablaeufe-1216/dissection"; M = "src/modules/"
def n(f): t = open(f).read(); return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
def lade(p): return json.load(open(p))
def schreibe(p, j):
    raw = open(p).read(); e = "\n" if raw.endswith("\n") else ""
    ind = next((i for i in (1, 2) if json.dumps(json.loads(raw), ensure_ascii=False, indent=i) + e == raw), None)
    assert ind, p + " : mis en page à la main"
    open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind) + e)
def zeile(f, muster, nr=0):
    L = [i + 1 for i, l in enumerate(open(f).read().split("\n")) if muster in l]; assert L, (f, muster); return f"{f}:{L[nr]}"
def gelesen(j, liste):
    for f, c in liste.items(): j["fichiers"][M + f] = {"lignes": n(M + f), "tranches": [[1, n(M + f), "Neuf, lu en entier le 23.12 : " + c]]}
def text(p, a, b, mal=1):   # fichier mis en page à la main : un remplacement de texte
    raw = open(p).read(); assert raw.count(a) == mal, (p, a, raw.count(a)); raw = raw.replace(a, b); json.loads(raw); open(p, "w").write(raw)

p = f"{D}/d1-lecture/nachlesen1221.json"; j = lade(p)
gelesen(j, {
 "bestaetigung/fallGruppen1223.js": "réunit les Planungs-Fälle d'une même absence (personne, motif, Baustelle, semaine) ; un texte écrit autrement reste seul ; le compte de l'en-tête = ce que la liste montre ; pur.",
 "bestaetigung/fallGruppe1223.jsx": "une absence, une ligne ; les jours dans l'ordre ; « Alle n als entschieden markieren » seulement avec le droit (darf), par onAlle de l'écran ; chaque Tag reste dans le dépli avec son bouton ; aucune écriture ici.",
 "einsatzsteuerung/karteGruende1223.js": "le signe d'une carte dit sa raison : qui, quel Nachweis, quelle règle de temps ; « darf nicht » seulement si la personne est vraiment bloquée ; un seul manque se nomme, plusieurs se comptent ; pur, mêmes juges qu'hier.",
 "einsatzsteuerung/planWirkung/PlanWirkungStill.jsx": "la ligne courte quand un changement du plan n'a aucun effet ; « Rückgängig » vient de l'appelant, éteint si la cellule a changé depuis ; aucune écriture.",
 "einsatzsteuerung/planWirkung/ohneFolgen.js": "vrai seulement si tout est lu (projets, LV) et que rien ne bouge ; pur.",
 "maHeute/ohneAbwesenheit.js": "retire de « Dein Stand » les Schichten d'un jour d'absence (isAbsent, la table du Plan) ; sans la table, rien ne change ; pur."})
schreibe(p, j)

for name, f in {
 "ln1": {"ln/rechnungFehltStand.js": "garde en mémoire la liste « Rechnung fehlt » que la file a calculée, pour les écrans qui la redisent ; null = clé éteinte, vide = rien ou pas lu ; aucune écriture au magasin."},
 "projekte1": {
  "projekte/lnVersand/lnMailErsatz.js": "l'expéditeur des LN quand la zuständige Adresse est absente : la personne connectée, puis zuständig, Vertretung, une adresse du LN-Management ; seulement une adresse active, testée et présente ; clé serveur ln:mail_ersatz_lnb_1223 AUS : le choix d'hier ; pur, partagé avec l'edge ln-mail.",
  "projekte/planFelder1223.js": "après la saisie de l'A-Nr. ou de la Projekt-Nr. au plan, les champs encore vides du jour viennent du projet s'il est unique ; écrit par la porte du plan de l'appelant (schreiben) et le dit ; projets illisibles : rien.",
  "projekte/projektAbschlussOffen.js": "ce qui reste ouvert quand on archive un projet : jours à venir, sans LN, sans Rechnung, factures non payées, Nachträge sans décision ; LV pas lu : « nicht gelesen » ; ne bloque rien ; pur.",
  "projekte/projektZiel1223.js": "une cloche de projet ouvre son projet : l'id en mémoire de page, pris une fois ; le cycle Nachtrag porte son projet et « 2. Einreichung » ; aucune écriture.",
  "projekte/rechnungOhneLv.js": "les factures du Rechnungsausgang qu'aucun Los ne nomme, et une facture stornierte au LV : la ligne « Rechnung » du Handlungsbedarf le dit ; pur ; insBild fait venir la saisie à l'écran une fois."},
 "tagesbericht1": {"tagesbericht/ohneTechnik.js": "sorti de netzCockpit.js tel quel : retire d'un texte montré les identifiants techniques ancrés (uuid, pt_…, :S31, préfixes en tête) ; n'importe rien, pour que le téléphone du Mitarbeiter ne charge pas le catalogue."}}.items():
    p = f"{D}/d2-lots/{name}.json"; j = lade(p); gelesen(j, f)
    if name == "ln1": j["lectures"].append({"appels": [zeile(M + "ln/useRechnregEineQuelle1213.js", "rechnungRepository.list()", -1)], "raison": "rechnregMitZahlungLesen : la Zuordnung relue pour la même règle sans React (Dossiers) ; illisible : le registre tel quel"})
    if name == "projekte1":
        j["lectures"].append({"appels": [zeile(M + "projekte/lnVersand/lnVersandDaten.js", 'rpc("ln_mail_absender_heute_1223")')], "raison": "ln_mail_absender_heute_1223 : qui des expéditeurs est absent aujourd'hui (lecture) ; clé AUS ou échec : la liste d'hier"})
        g = next(x for x in j["gestes"] if x["id"] == "projekte.nachtragKandidatErfassen"); g["appels"].append(zeile(M + "projekte/nachtragGruppeGeste1223.js", "projekteRepository.nachtragErfassen("))
    schreibe(p, j)

# « Vertragsdaten speichern » : le geste et son pas dans « Projekt aufsetzen », comme sur h98 (en production) — le texte de h98, lu là
def h98(f): return json.loads(subprocess.run(["git", "show", f"d585120c16f:{D}/{f}"], capture_output=True, text=True, check=True).stdout)
ID = "projekte.vertragsdatenSpeichern"
p = f"{D}/d2-lots/projekte2.json"; j = lade(p); j["gestes"].append(next(x for x in h98("d2-lots/projekte2.json")["gestes"] if x["id"] == ID)); schreibe(p, j)
AB = "projekte.ablauf.projektAufsetzen"
p = f"{D}/d2-lots/projekte1.json"; j = lade(p); alt = next(x for x in h98("d2-lots/projekte1.json")["ablaeufe"] if x["id"] == AB)
schl = next(k for k, v in alt.items() if isinstance(v, list) and any(isinstance(s, dict) and s.get("geste") == ID for s in v))
next(x for x in j["ablaeufe"] if x["id"] == AB)[schl].append(next(s for s in alt[schl] if s.get("geste") == ID)); schreibe(p, j)

# D1 : dans D1.json et dans son Teil
W = M + "ma-profil/profilWarten.js"; UB = M + "bestaetigung/components/UnbestaetigtBoard.jsx"; APP = "src/legacy/App.jsx"
SENDE = zeile(APP, "betroffen.forEach((ctx,id)=>"); MARKE = zeile(APP, "uebGeaendert.current.delete(") if "uebGeaendert.current.delete(" in open(APP).read() else zeile(APP, "uebAlt.delete(")
ALLE = zeile(UB, "const alleErledigt = async"); OHNE = zeile(M + "dispoteam/komm/ohneAntwort.js", ".delete(")
NE = [("app2", {"appels": [MARKE], "raison": "Map en mémoire : la marque « geändert » de « auf alle Tage übernehmen » s'efface quand tous les autres jours l'ont"}),
      ("dispoteam", {"appels": [OHNE], "raison": "Map.delete en mémoire : un fil auquel le bureau a répondu n'attend plus (komm:ohne_antwort_1223)"})]
def d1(j, teil=None):
    for e in j["gestes"]:
        if e["id"] == "app.zwillingFertig" and SENDE not in e["appels"]: e["appels"].append(SENDE)
        if e["id"] == "bestaetigung.planungsfallErledigen" and ALLE not in e["appels"]: e["appels"].append(ALLE); e["doutes"] += f" « Alle n als entschieden markieren » ({ALLE}) : le même geste, Fall par Fall, pour une absence de plusieurs jours."
    for t, x in NE:
        if teil is None: j["nonEcritures"].append({**x, "teil": t})
        elif teil == t: j["nonEcritures"].append(x)
p = f"{D}/D1.json"; j = lade(p); d1(j)
for e in j["gestes"]:
    if e["id"] in ("ma-profil.fotoAendern", "ma-profil.fotoEntfernen"): e["appels"].insert(0, W + ":12")
for e in j["techniques"]:
    if e["id"] == "ma-profil.nichtStoeren": e["appels"].insert(0, W + ":14")
schreibe(p, j)
for t in ("app2", "bestdurch", "dispoteam"): p = f"{D}/d1-teile/{t}.json"; j = lade(p); d1(j, t); schreibe(p, j)
p = f"{D}/d1-teile/abwma.json"; raw = open(p).read()
for i, nr in (("ma-profil.fotoAendern", 12), ("ma-profil.fotoEntfernen", 12), ("ma-profil.nichtStoeren", 14)):
    raw, k = re.subn('("id": "' + re.escape(i) + '",(?:\\s*"titre_de": "[^"]*",)?\\s*"appels": \\[)', lambda m: m.group(1) + f'"{W}:{nr}", ', raw); assert k == 1, i
json.loads(raw); open(p, "w").write(raw)

# D5 : la trace du changement de niveau dans le Verlauf de l'app
p = f"{D}/d5bis/D5-erzeugt.json"; j = lade(p); LES = M + "planspiel1215/host/plan1222/ville-autopilot/lesen.js"
g = next(x for x in j["gestes"] if x["id"] == "plan1222.autopilot_stufe"); g["wo"].append(zeile(LES, "logEreignis(")); g["schreibt"] += " ; Verlauf « zwilling_autonomie »"; schreibe(p, j)
print("inscrit", schl, SENDE, MARKE, ALLE, OHNE)
