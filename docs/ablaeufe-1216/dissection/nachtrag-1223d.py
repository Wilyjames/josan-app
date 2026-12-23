# C2-ROUGES-SUITE 23.12.2026 (h97) — après reancrer-alles-1223d.py : les 30 fichiers neufs, LUS en entier, et les écritures neuves, inscrites.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/nachtrag-1223d.py, puis les cinq assembleurs nommés là-bas.
import json
D = "docs/ablaeufe-1216/dissection"; M = "src/modules/"
def n(f): t = open(f).read(); return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
def lade(p): return json.load(open(p))
def schreibe(p, j): raw = open(p).read(); open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=1) + ("\n" if raw.endswith("\n") else ""))
def gelesen(j, liste):
    for f, c in liste.items(): j["fichiers"][M + f] = {"lignes": n(M + f), "tranches": [[1, n(M + f), "Neuf, lu en entier le 23.12 : " + c]]}

# ---------- D1
p = f"{D}/d1-lecture/nachlesen1221.json"; raw = open(p).read(); j = json.loads(raw)
gelesen(j, {
 "abwesenheit/aenderungGlocke.js": "clé abwesenheit:aenderung_glocke_1223 (AUS) : une cloche par profil qui décide les congés (sans le motif) quand un changement est demandé, une à la personne quand il est refusé ; sans fiche sûre, aucune. Un seul envoi (l.43), ses pannes avalées.",
 "abwesenheit/zeitraumZusatz.js": "la période d'une demande ne s'écrit que si son texte ne la dit pas déjà ; affichage pur, aucune écriture.",
 "einsatzsteuerung/bogenEscape1223.js": "Échap ferme la feuille ouverte du Wochenplan, sauf si elle écrit (laeuft), si une fenêtre est par-dessus ou un champ actif ; écouteur retiré en partant, rien n'est écrit.",
 "einsatzsteuerung/zuTunVorbei1223.js": "la seule clé planung:zutun_vorbei_1223 (AUS), lecture fermée en erreur ; aucune écriture.",
 "koordination/faktZeichen.js": "le nom d'un signe du serveur (blitz, kette, info) devient le signe ; mot inconnu : point ; pur.",
 "ma-profil/profilTexte1223.js": "textes : rien à enregistrer, cause d'un Push refusé, date d'une Meldung en texte ; pur.",
 "ma-suche/bereiche.js": "les écrans du Mitarbeiter et leurs mots de recherche, sans accent ni casse ; karteZeigen attend la carte du Profil 25 fois 120 ms puis abandonne ; aucune donnée, aucune écriture.",
 "maDesign2/plan/andereWochen.js": "compte les Schichten à confirmer des autres semaines (refusées, absences et semaines non libérées exclues) ; lecture pure.",
 "maHeute/tagesStand.js": "réunit Check-in et présence en un seul état du jour ; le Check-in l'emporte sur rien ou sur un « unterwegs » plus ancien ; retrouve une Absage encore ouverte ; ne garde en mémoire que la dernière présence du même compte ; aucune écriture.",
})
schreibe(p, j) if json.dumps(json.loads(raw), ensure_ascii=False, indent=1).strip() == raw.strip() else open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=2 if "\n  \"" in raw else 1) + "\n")
TECH = {"id": "abwesenheit.aenderungGlocke", "appels": [M + "abwesenheit/aenderungGlocke.js:43"], "raison": "Cloche dérivée des gestes « Änderung beantragen » et « Änderung ablehnen » (abwesenheit:aenderung_glocke_1223, AUS) ; aucune donnée métier écrite"}
ORT = M + "abwesenheit/wirkung.js:224"
p = f"{D}/D1.json"; j = lade(p); j["techniques"].append({**TECH, "teil": "abwma"})
next(g for g in j["gestes"] if g["id"] == "abwesenheit.urlaubAenderungAnnehmen")["appels"].append(ORT); schreibe(p, j)
p = f"{D}/d1-teile/abwma.json"; raw = open(p).read()   # mis en page à la main : deux ajouts de texte
a = '    {"id": "ma-design.glockePalette",'; assert raw.count(a) == 1; raw = raw.replace(a, "    " + json.dumps(TECH, ensure_ascii=False) + ",\n" + a)
i = raw.index('"id": "abwesenheit.urlaubAenderungAnnehmen"'); k = raw.index("]", raw.index('"appels"', i)); raw = raw[:k] + ", " + json.dumps(ORT) + raw[k:]
json.loads(raw); open(p, "w").write(raw)

# ---------- D2
def lot(name, fichiers=None, techniques=(), lectures=(), plus=None):
    p = f"{D}/d2-lots/{name}.json"; j = lade(p); gelesen(j, fichiers or {}); j["techniques"] += list(techniques); j["lectures"] += list(lectures)
    if plus: next(t for t in j["techniques"] if t["id"] == plus[0])["appels"].append(plus[1])
    schreibe(p, j)
lot("anschlaege1", {"bautagebuch/components/BautagebuchHeute.jsx": "le bouton Bautagebuch sur Heute : clé doku:bautagebuch, Sakra de la Schicht principale du jour, jamais en lecture seule ; le bouton rendu est celui d'avant, aucun droit neuf."})
lot("ln1", {"ln/freigabeVersand1223.js": "la question avant la Freigabe d'un LN Büro : quoi, à qui, quand ; réglages illisibles = « nicht gelesen » ; sans oui en base, dit que rien ne part seul ; freigabeSperre refuse un document non lu, une Pflichtangabe ouverte ou l'absence de signature du bureau. Lit les réglages, n'écrit rien."},
    lectures=[{"appels": [M + "ln/abrechenbarGlocke.js:79"], "raison": "rechnungRepository.list : lecture de la facturation avant de sonner « abrechenbar » (la cloche elle-même : ln.tech.abrechenbarGlocke)"}])
lot("projekte1", {
 "projekte/aktenAbfrage.js": "une lecture tombée sans dernier état connu lève au lieu de rendre « keine Akte » ; lecture seule.",
 "projekte/components/AbrufRechnungVorschlag.jsx": "clé projekte:abruf_rechnung_vorschlag_1223 (AUS = null) : propose la facture confirmée pour un LN ; le clic passe par onLos de l'hôte, un seul envoi à la fois ; lecture tombée : pas de proposition.",
 "projekte/components/KandidatenListe.jsx": "les candidats Nachtrag en groupes repliés, vingt à la fois, et « Alle zeigen » avec le nombre ; affichage seul.",
 "projekte/components/ProjektAuftrag.jsx": "art et priorité du contrat d'un projet, clé planspiel:konzept_auftrag_daten_1222 chez l'hôte ; boutons seulement pour qui peut écrire et après une lecture réussie ; refus affiché ; une écriture : vertragsdatenSpeichern.",
 "projekte/components/ProjektStammdaten.jsx": "corrige titre, client, numéros d'un projet ; n'envoie que les champs changés ; refusé, la saisie reste.",
 "projekte/kandidatenGruppen.js": "range les candidats nés d'une Schicht par type et Baustelle au-delà de trois ; rien n'est retiré ni recalculé ; pur.",
 "projekte/lnVersand/LnVersandLage.jsx": "l'état de l'envoi des LN par projet, lu par la fonction de bord ; panne, droit refusé et rien : trois phrases ; le oui part avec la liste vue et l'état vu ; envoi et oui seulement si darfSenden.",
 "projekte/lnVersand/lnMailLage.js": "pourquoi rien n'est parti et où le régler : manques, LN qui bloquent, oui « immer » ou « einmal » ; un Termin manqué ne part jamais seul ; aucun nom ni adresse dans le résultat d'un passage ; pur.",
 "projekte/lnVersand/lnRuecklauf.js": "un retour signé est rangé d'abord, marqué « bestätigt » ensuite ; un refus lève et rien n'est marqué ; les portes lui sont données par l'appelant.",
 "projekte/lnVersand/lnVersandLageText.js": "phrases du dernier passage et état de secours tiré des seuls réglages (le oui n'y est pas jugé) ; pur."},
 lectures=[{"appels": [M + "projekte/components/AbrufRechnungVorschlag.jsx:17"], "raison": "rechnungRepository.list : lecture de la facturation pour proposer un numéro (clé projekte:abruf_rechnung_vorschlag_1223, AUS)"}])
W = M + "projekte/nachtragTerrainRepository.js"
lot("projekte2", {
 "projekte/preisLuecke.js": "la phrase « Std. ohne Preis » quand une partie seulement des heures a un prix ; pur.",
 "projekte/projektStammdaten.js": "clé projekte:stammdaten_bearbeiten_1223 (AUS) ; le patch se pose sur le projet relu, une A-Nummer ajoutée entre-temps par un autre reste ; sans titre ni numéro : refusé ; pur.",
 "projekte/vertragsdaten.js": "art (4 valeurs) et priorité (1 à 99) du contrat, une ligne par projet dans projekt_auftrag ; vide = « nicht hinterlegt » ; valeur hors concept refusée ici et en base ; refus traduits, ne lève jamais ; une écriture (upsert, l.97)."},
 techniques=[{"id": "projekte.tech.mehrleistungWiederOeffnen", "appels": [W + ":93", W + ":100", W + ":103"], "raison": "Retour de projekte.mehrleistungAlsNachtrag par « Rückgängig » d'un ordre du Zwilling (lib/vernetzung/wirkung/projekteAuto1223.js, clé vernetzung:wirkung_projekte_1217, AUS) : la Mehrleistung redevient « gemeldet » ; aucun bouton propre"},
  {"id": "projekte.tech.vertragsdatenPorte", "appels": [M + "projekte/vertragsdaten.js:97"], "raison": "Porte vertragsdatenSpeichern (projekt_auftrag) ; geste neuf chez l'appelant ProjektAuftrag.jsx, sous planspiel:konzept_auftrag_daten_1222 (AUS), pas encore rangé dans un Ablauf"}])
lot("projektierung2", {
 "projektierung/druckText.js": "un seul nettoyage pour tous les PDF : signes hors WinAnsi remplacés, lettre de base gardée, sinon « ? » ; pur.",
 "projektierung/feldZahl.js": "lit un nombre à l'allemande ; pour un km le point est la virgule ; pur."},
 lectures=[{"appels": [M + "projektierung/components/ProjektierungBereich.jsx:301"], "raison": "regelwerkLesen : relecture des Hausregeln après une panne"},
  {"appels": [M + "projektierung/components/ProjektierungBereich.jsx:458"], "raison": "auflisten : liste relue avant de créer un dossier, contre le doublon"}])
lot("projektierung3", {
 "projektierung/leseWerte.js": "lit km, Räumzeit et Pegel ; une forme douteuse rend null ou « unlesbar », rien n'est deviné ; du bruit, la valeur la plus forte ; pur.",
 "projektierung/siplaNummer.js": "le numéro d'un Sicherungsplan ramené à une écriture, tirets et espaces compris ; sans trait, seulement majuscules et cinq chiffres ; pur.",
 "projektierung/speicherFehler.js": "nomme une écriture levée : quatre yeux, droit, collision, ou non relue ; pur.",
 "projektierung/zentraleKm.js": "le km de la Zentrale : celui de la feuille avant celui du dossier, sinon inconnu ; signale une contradiction ; pur."})
print("inscrit")
