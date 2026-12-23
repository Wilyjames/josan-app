# P1 GARDES 23.12.2026 (tête « app entière ») — après reancrer-alles-1223d.py : les 21 fichiers neufs, LUS en entier, et les écritures neuves, inscrites.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/nachtrag-1223e.py, puis les cinq assembleurs nommés là-bas.
import json
D = "docs/ablaeufe-1216/dissection"; M = "src/modules/"
def n(f): t = open(f).read(); return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
def lade(p): return json.load(open(p))
def schreibe(p, j): raw = open(p).read(); open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else ""))
def gelesen(j, liste):
    for f, c in liste.items(): j["fichiers"][M + f] = {"lignes": n(M + f), "tranches": [[1, n(M + f), "Neuf, lu en entier le 23.12 : " + c]]}
def ersetze(p, paare):
    raw = open(p).read()
    for a, b in paare: assert a in raw, (p, a); raw = raw.replace(a, b)
    json.loads(raw); open(p, "w").write(raw)

# ---------- D1
p = f"{D}/d1-lecture/nachlesen1221.json"; raw = open(p).read(); j = json.loads(raw)
gelesen(j, {
 "abwesenheit/components/ErsatzSuchenLinks.jsx": "un lien par Schicht encore tenue par la personne absente, sept au plus puis « + n weitere » ; sans oeffneZiel ou sans Schicht : rien ; navigation seule.",
 "abwesenheit/ersatzSchichten.js": "les Schichten planifiées d'une absence, d'aujourd'hui à sa fin, retrouvées par le nom (gleicherName) ; triées par jour et heure ; pur.",
 "dispoteam/komm/OhneAntwort.jsx": "le bouton « n Personen warten auf Antwort » ; un clic filtre la liste, un second la remet ; liste vide : rien ; affichage seul.",
 "dispoteam/komm/ohneAntwort.js": "clé komm:ohne_antwort_1223 (AUS) : les fils où la personne attend, sept jours au plus, avis automatiques exclus, Notfall puis Problem puis le plus ancien, avec sa Schicht du jour ; seulement les thèmes permis ; pur.",
 "dispoteam/komm/ohneAntwortHook.js": "sous la même clé, garde les seuls fils présents et non archivés : le nombre dit est celui des lignes montrées ; éteinte, les lignes telles quelles ; aucune lecture en plus.",
 "durchfuehrung/components/LageZuerst.jsx": "montre en tête de la Durchführung la situation calculée par lageZuerst.js, cinq causes au plus ; les boutons appellent les gestes de l'écran hôte (Liste, « Alle als durchgeführt bestätigen », Anwesenheit), et sans droit d'écrire seule la Liste reste ; aucune écriture propre.",
 "durchfuehrung/lageZuerst.js": "clé durchfuehrung:lage_zuerst_1223 (AUS), lecture fermée en erreur ; range chaque Einsatz fini et non constaté dans une seule cause (krank, frei, Absage, ohne Zusage, Monat zu, rest) et dit la suite pour le Lohn ; aujourd'hui, qui est en service sans Anwesenheit ; rien n'est relu ; pur.",
 "einsatzsteuerung/kostenLuecken1223.js": "un poste de coût dont une partie manque (Satz, Miete, Entfernung) perd son montant et gagne son motif ; un loyer saisi à 0 reste un vrai 0 ; une lecture pas finie se dit « noch nicht gelesen » ; pur.",
 "einsatzsteuerung/zwillingAbschluss1223.js": "retrouve les Kästen d'un Zwilling par leurs sid quand les positions changent (null si tous effacés) et dit case par case ce qui a changé, l'heure seule à part ; un Zwilling armé avant le 23.12 reste tel quel ; pur, l'envoi est dans App.jsx.",
 "ma-design/NichtGeladen.jsx": "la phrase « nicht geladen » de l'app Mitarbeiter avec « Erneut laden » (relit, n'écrit pas) ; une pour les données, une pour le plan.",
 "ma-design/infoSatz.js": "une phrase par demande (Abwesenheit, Vorschuss, Tausch, Tanken) : seit wann, bei wem, was gilt ; un champ absent se dit ou tombe ; aucun montant calculé ; pur.",
 "ma-design/nichtGeladenStand.js": "les textes « nicht geladen » et quand ils valent ; Lohnabrechnungen : null du serveur = « fehlt », undefined = « lädt » ; Verfügbarkeit non lue : rien à toucher, pour ne pas perdre l'ancienne ; lecture seule.",
 "ma/infoSatz.js": "phrases de l'écran MA (Ist-Zeit, LN, PSA, Nachweis, Unterweisung, Bautagebuch) : seit wann, wer dran ist, sinon was ; une Nachtschicht finit le lendemain ; seuls des jours et l'écart au plan sont calculés ; pur.",
})
schreibe(p, j) if json.dumps(json.loads(raw), ensure_ascii=False, indent=1).strip() == raw.strip() else open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=2 if "\n  \"" in raw else 1) + "\n")
# GfAbteilungLeiste : le fichier a grandi de 74 à 103 lignes, relu en entier.
G = M + "koordination/components/GfAbteilungLeiste.jsx"; a = f'"{G}": {{"lignes": 74, "tranches": [[1, 74, "'
ersetze(f"{D}/d1-lecture/koordination1.json", [(a, f'"{G}": {{"lignes": {n(G)}, "tranches": [[1, {n(G)}, "Relu en entier le 23.12 : sous perf:nav_sofort_1223, la barre attend d\'être à l\'écran avant de lire ; toujours aucune écriture. ')])
# « Zwilling fertig » : l'envoi est descendu d'une ligne (zuerst zwillingZellen, puis sende).
Z = [("src/legacy/App.jsx:8909", "src/legacy/App.jsx:8910")]
for p in (f"{D}/D1.json", f"{D}/d1-teile/app2.json"): ersetze(p, Z)
RAM = {"appels": [M + "dispoteam/komm/ohneAntwort.js:36"], "raison": "Map.delete en mémoire : le bureau a répondu, le fil n'attend plus (rien n'est écrit)."}
REF = {"appels": ["src/legacy/App.jsx:8909"], "raison": "Set.delete de la ref aendNotifiziert en mémoire : après « Zwilling fertig », ces cases peuvent de nouveau être signalées (rien n'est écrit)."}
p = f"{D}/D1.json"; j = lade(p); j["nonEcritures"] += [{**RAM, "teil": "dispoteam"}, {**REF, "teil": "app2"}]; schreibe(p, j)
p = f"{D}/d1-teile/dispoteam.json"; j = lade(p); j["nonEcritures"].append(RAM); schreibe(p, j)
p = f"{D}/d1-teile/app2.json"; j = lade(p); j["nonEcritures"].append(REF); schreibe(p, j)

# ---------- D2
def lot(name, fichiers=None, techniques=()):
    p = f"{D}/d2-lots/{name}.json"; j = lade(p); gelesen(j, fichiers or {}); j["techniques"] += list(techniques); schreibe(p, j)
lot("ln1", {"ln/zielZeigen.js": "amène la Baustelle attendue en haut de l'écran et la suit 4 s ; ouvre les détails fermés autour ; le premier geste de la personne arrête tout et retire les écouteurs ; aucune donnée."})
lot("projekte1", {
 "projekte/abrufDokumente.js": "lecture partagée de state:dokumente ; tombée sans rien elle lève, tombée avec un miroir elle le rend marqué « gefallen » ; lecture seule.",
 "projekte/components/ProjekteLage.jsx": "clé projekte:info_standard_1223 : la situation des projets (lage1223.js) ; ne lit les documents que si un projet a un LV ; plan en cours ou lecture tombée : dit ; un clic ouvre le projet et amène l'endroit du geste ; aucune écriture.",
 "projekte/lage1223.js": "clé projekte:info_standard_1223 (AUS), fermée en erreur : heures de trop, prévision, fonctions hors LV, Nachträge en attente, LN sans Abruf, projets sans Soll, numéros sans projet ; chaque nombre porte sa liste ; Stunden et Schichten seulement, aucun montant ; pur.",
 "projekte/nachtragGruppe1223.js": "clé projekte:nachtrag_gruppe_1223 (AUS) : un groupe de candidats devient un Nachtrag avec les refs de chaque Schicht ; le Betreff ne porte aucun nom de personne ; sommes des candidats ; pur.",
 "projekte/nachtragGruppeGeste1223.js": "la question avec Stunden, Betrag et « ohne Preis », puis une écriture par la porte existante nachtragErfassen (l.17) ; refus affiché ; sans oui, rien."},
 techniques=[{"id": "projekte.tech.nachtragGruppeErfassen", "appels": [M + "projekte/nachtragGruppeGeste1223.js:17"], "raison": "Variante groupée de projekte.nachtragKandidatErfassen, même porte et même droit (nachtrag) ; bouton « Als einen Nachtrag erfassen » sous projekte:nachtrag_gruppe_1223 (AUS), pas encore rangée dans un Ablauf"}])
lot("projektierung3", {"projektierung/lage1223.js": "clé projekte:info_standard_1223 : chaque tâche de heuteZuTun.js avec wen, warum, sonst, tun, woher et la liste de ses Schichten ; toutes les Schichten sans Sicherungsplan en une ligne ; plan non lu : « wird gelesen » ; pur."})

# ---------- Paie : registre de lecture seulement, une ligne ajoutée à chacun des deux fichiers (aucun code de paie touché ici)
for f, neu in {"components/KlaerungTab.jsx": "au-delà de 20 candidats « alle zeigen », et une lecture tombée (LOHN_KLAERUNG_KEY) montre l'état « fehler »", "einheit.js": "azkAuszahlung et ausgleich, déjà comptés dans le Brutto, voyagent avec lui (l.150) ; aucun calcul changé"}.items():
    F = M + "lohn/" + f; N = n(F); treffer = 0
    for i in range(1, 8):
        p = f"{D}/lohn/lot-0{i}.registre.json"; raw = open(p).read(); j = json.loads(raw); e = j.get("fichiers", j).get(F)
        if not e: continue
        assert e["lignes"] == N - 1 and e["tranches"][-1][1] == N - 1; e["lignes"] = N; e["tranches"][-1][1] = N; e["tranches"][-1][2] += f" · Ajout lu le 23.12 : {neu}."; treffer += 1
        open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else ""))
    assert treffer == 1, F
print("inscrit")
