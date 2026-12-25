# LOTS-RESTES 25.12.2026 (réunion du Zug 46) — ce qui a changé ou est né depuis le registre, LU (fichiers neufs en entier, sinon le diff depuis la version inscrite), et les écritures neuves classées.
# Usage (racine du dépôt), UNE fois : python3 -I docs/ablaeufe-1216/dissection/nachtrag-1225.py, puis les cinq assembleurs (node scripts/register-vor-zug.mjs).
import json, glob
D = "docs/ablaeufe-1216/dissection"; M = "src/modules/"; Z = "src/lib/zwilling/loesen/"
def n(f): t = open(f).read(); return len(t.split("\n")) - (1 if t.endswith("\n") else 0)
def lade(p): return json.load(open(p))
def schreibe(p, j):
    raw = open(p).read(); e = "\n" if raw.endswith("\n") else ""
    ind = next((i for i in (1, 2) if json.dumps(json.loads(raw), ensure_ascii=False, indent=i) + e == raw), None)
    assert ind, p + " : mis en page à la main"
    open(p, "w").write(json.dumps(j, ensure_ascii=False, indent=ind) + e)
def zeile(f, muster, nr=0):
    L = [i + 1 for i, l in enumerate(open(f).read().split("\n")) if muster in l]; assert L, (f, muster); return f"{f}:{L[nr]}"
def eintrag(alt, f, c):
    """Fichier neuf : une tranche entière. Fichier connu : les tranches d'hier, plus celle du changement relu."""
    if not alt: return {"lignes": n(f), "tranches": [[1, n(f), "Neuf, lu en entier le 25.12 : " + c]]}
    t = [x for x in alt["tranches"]]; ende = max(x[1] for x in t); assert ende < n(f), (f, ende, n(f))
    return {"lignes": n(f), "tranches": t + [[ende + 1, n(f), "Changement depuis le registre, relu le 25.12 (diff entier) : " + c]]}

# ---------- D1 : registre complémentaire ----------
G = lade(f"{D}/registre-lecture-d1.json")["fichiers"]
for p in sorted(glob.glob(f"{D}/d1-nachlesen-1218-*.json")):
    for f, e in lade(p)["fichiers"].items(): G.setdefault(f, {"lignes": e["lignes"], "tranches": []}); G[f] = {"lignes": e["lignes"], "tranches": G[f]["tranches"] + e["tranches"]}
D1 = {
 "abwesenheit/aenderungSpur.js": "datumBeantwortet : une ligne de Verlauf de plus (urlaub_datum_beantwortet), la réponse de la personne aux jours proposés.",
 "abwesenheit/components/MaDatumVorschlag.jsx": "« Neue Tage » chez la personne : « Ja, passt » / « Nein, passt nicht » par abwesenheitAenderungTor.datumAntworten ; éteint en lecture seule ; l'échec est dit ; après la réponse, une phrase.",
 "abwesenheit/datumVorschlag.js": "les jours proposés pour un Urlaub : une Rückfrage qui porte datumVorschlag, la réponse remet « eingereicht » ; après un « Ja » le bureau juge les nouveaux jours et sa décision les écrit ; seulement Urlaub, jamais des jours passés ; pur.",
 "abwesenheit/ohneSchirm1224.js": "Gespräch et Sonstiges suivent la règle de l'écran (antragEntscheidetWirklich) ; inscrire une absence demande aussi le droit « antraege » que le serveur exige ; la proposition de jours passe à la porte ; le mois fermé ne se demande que pour krank et urlaub.",
 "abwesenheit/regeln.js": "Kurzarbeit et Schlechtwetter comptent comme non payés par la firme ; ausfallMotiv rend leur nom, sinon null ; pur.",
 "abwesenheit/repository.js": "datumAntworten : seulement sa propre ligne et une proposition ouverte, retour en « eingereicht », Verlauf et cloche à qui décide ; la liste et la décision voient les jours acceptés.",
 "abwesenheit/wirkung.js": "les phrases intermédiaires d'un congé accordé se taisent pendant « Genehmigen und Ersatz übernehmen » (leiseMerken) ; l'avertissement « Urlaubskonto neu angelegt » reste.",
 "bestaetigung/components/PlanGeoeffnetZeile.jsx": "un mot par personne à côté de « Plan gesendet » : la RPC ma_plan_geoeffnet_lesen est lue toutes les deux minutes ; clé éteinte ou lecture tombée : rien ; aucune écriture.",
 "bestaetigung/logic.js": "wochenBilanz ne compte plus « bestätigt » une personne malade ou en congé accordé, lu dans les Anträge ; elle reste dans le total ; une Schicht faite n'est pas touchée ; pur.",
 "bestaetigung/planGeoeffnetWort1224.js": "« noch nicht geöffnet », « seit dem Senden nicht geöffnet » ou « zuletzt geöffnet » ; rien n'est affirmé sans lecture ni pour un envoi plus ancien que la donnée ; pur.",
 "bestaetigung/repository.js": "erinnerungZurueck : le rappel repris sort du compteur des rappels (seulement l'heure de ce geste) avec sa ligne de Verlauf ; bestaetigungTueren1224 donne les portes nues à rueckweg1224.js.",
 "bestaetigung/rueckweg1224.js": "les retours : reprendre une semaine, un retour WhatsApp ou un cas clos ; motif obligatoire, l'image d'avant se remet seulement si rien n'a changé depuis ; Verlauf à chaque fois ; les cloches « bitte bestätigen » s'éteignent ; même file et même droit que la Bestätigung.",
 "bestaetigung/zurueckGlocke.js": "offeneEinsaetze : les Schichten nommées encore au plan de cette personne, et sa fiche ; un homonyme ne désigne personne ; lecture seule.",
 "dispoteam/gruppeSpeicher.js": "gruppeKontext rend qui est le compte dans la Gruppe, tel que DispoTeamKopf l'a posé ; null avant ; aucune écriture.",
 "einsatzsteuerung/ausfallOrtSchreiben.js": "« War vor Ort? » : la réponse par personne est posée sur le jour du plan (markeSetzen), les autres restent ; ortVerlauf rend la ligne de Verlauf avant et après ; l'écriture est celle du plan, chez l'appelant.",
 "einsatzsteuerung/besterPlan/rechnen.js": "besterPlanRechnen prend les semaines de la coque quand le dépôt commun n'a pas pu être relu ; standMitWoche fait lire le plan depuis « Start » ; aucune écriture.",
 "einsatzsteuerung/components/AusfallVorOrt.jsx": "sous le statut d'un Ausfall payé, une ligne par personne : Nein (pas de VMA) ou Ja avec de quand à quand ; « Niemand war vor Ort » pour tous ; éteint en lecture seule ; la réponse part par onAntwort.",
 "einsatzsteuerung/components/PlanKonflikte.jsx": "un nom de Baustelle changé sur plusieurs jours est une seule question (konflikteGruppieren), le choix vaut pour chaque champ du groupe ; au téléphone la carte vient sous les yeux.",
 "einsatzsteuerung/components/PlanungsPanel.jsx": "la même personne sur deux Baustellen à la même heure devient un point à régler (zweiOrtePunkte) avec ses suites (FolgenZweiOrte) ; clé éteinte : rien.",
 "einsatzsteuerung/repository.js": "antwortWiederherstellen : une réponse retirée d'un fil de cas redevient valable, motif obligatoire, Verlauf fall_antwort_wiederhergestellt ; refusée si elle n'est plus retirée ; même file et droit « plan ».",
 "einsatzsteuerung/wochePruefen.js": "sous zwilling:dossier_1225 les lignes viennent de dossierMachbarkeit, la même fonction que Smart et la ville ; une source non lue est nommée (quellenFehlend) ; clé éteinte : le calcul d'hier ; pur.",
 "koordination/abteilungTeile1225.js": "ce qui compose chaque montant de « Kosten je Abteilung », avec les mêmes sources et le même temps ; un reste d'un centime a sa ligne ; Kraftstoff par jour et Baustelle, jamais un nom ; pur.",
 "koordination/components/KostenJeAbteilung.jsx": "chaque montant et le total s'ouvrent sur leurs parties (Zahl, ZahlTeileZeile) ; Kraftstoff est l'argent payé après le Beleg quand kostenVoll est allumé ; aucune écriture.",
 "koordination/kostenAbteilungVoll1224.js": "Kraftstoff, Unterkunft et Schulung passent par les mêmes collecteurs que la Statistik (récurrent compris) ; imZeitraum rend les positions de la période ; pur.",
 "koordination/repository.js": "mitRueckweg et zurueckstellen (corps dans rueckweg1224.js) ; une tâche bloquée sonne aussi chez qui l'a donnée, et la cloche se retire quand elle repart ; la cloche « gelöscht » va à un profil, plus à un nom.",
 "koordination/rueckweg1224.js": "la porte de retour des tâches, objectifs, rapports, décisions et reports : liste fermée de portes, motif obligatoire, refus si quelqu'un a changé la chose ; l'histoire gagne sa ligne, les cloches du geste s'éteignent.",
 "ma-design/naechsteDa1224.js": "la prochaine Schicht est celle d'un jour où la personne n'est pas absente ; sans absence ou rien de lu : ce que l'écran montrait ; pur.",
 "maDesign2/stunden/Stunden.jsx": "sous lohn:abwesend_sofort_1224 les heures d'un jour d'absence ne comptent plus tout de suite, sauf mois fermé, saisie Ist ou travail fait ; « auf 8 Std. aufgefüllt » au lieu de « 8-h-Minimum » ; aucune écriture.",
 "maHeute/aufgabenQuellen.js": "nochDa : une relecture tombée garde ce qui avait été lu, « Heute » ne reste plus un squelette sans réseau.",
 "maHeute/components/LoesKnopf.jsx": "le bouton d'une chose qui attend et ce qu'il a fait à la même place ; un deuxième appui pendant l'envoi est avalé ; « wartet » n'est jamais montré comme fait ; la ligne ouvre toujours l'endroit.",
 "maHeute/knoepfe1224.js": "sujet d'une ligne de « Heute » → mot du bouton et geste, saut ou porte ; éteint en vue empruntée ou clé éteinte ; springen touche l'élément exact et s'arrête au premier geste de la personne ; rien n'est écrit ici.",
 "maHeute/knopfTun1224.js": "l'appui : les gestes de Wily pour le Mitarbeiter (lire, juger, écrire, relire), semaine par semaine pour les Schichten ; sans réseau l'ordre attend sur le téléphone ; jamais une autre Schicht que celle de la ligne, jamais un message à la place du geste."}
schon = {f: G.get(M + f) for f in D1}
p = f"{D}/d1-nachlesen-1218-restes.json"
def nur_neu(f, c):
    e = eintrag(schon[f], M + f, c); return e if not schon[f] else {"lignes": e["lignes"], "tranches": [e["tranches"][-1]]}
open(p, "w").write(json.dumps({"_titel": "LECTURE COMPLÉMENTAIRE DE D1 — LOTS-RESTES (25.12) : les fichiers nés ou grandis dans la nuit du 24 au 25.12, hors paie.",
  "_regel": "Forme commune (d1-nachlesen.mjs). Un fichier déjà au registre : sa dernière tranche porte le changement relu (diff entier depuis la version inscrite).", "fichiers": {M + f: nur_neu(f, c) for f, c in D1.items()}}, ensure_ascii=False, indent=1) + "\n")

# ---------- D1 : écritures neuves (D1.json et son Teil) ----------
AB, BR, BW, EP, KR = M + "abwesenheit/repository.js", M + "bestaetigung/repository.js", M + "bestaetigung/rueckweg1224.js", M + "einsatzsteuerung/repository.js", M + "koordination/repository.js"
FALL = zeile(BR, "await sSet(FAELLE_KEY, [...(bestand || []), ...neueFaelle]);")
TECH = [
 ("abwma", {"id": "abwesenheit.datumVorschlagBeantworten", "appels": [zeile(AB, "vorschlagGlocken(neu, !!ja")], "raison": "« Neue Tage » : la personne répond Ja ou Nein aux jours que le bureau propose (sa ligne d'Antrag, Verlauf, cloche à qui décide) ; réponse à une Rückfrage, encore sans Ablauf comme toute Rückfrage"}),
 ("bestdurch", {"id": "bestaetigung.erinnerungZurueck", "appels": [zeile(BR, 'aktion: "bestaetigung_erinnert_zurueck"')], "raison": "retour d'un rappel (« Rückgängig » du Zwilling) : l'heure de ce geste sort du compteur des rappels ; suite des gestes « erinnern »"}),
 ("bestdurch", {"id": "bestaetigung.rueckweg1224", "appels": [zeile(BW, "await sSet(CONF2_KEY, { ...conf2, [k]: neu });"), zeile(BW, "if (woche) await sSet(CONF2_KEY"), zeile(BW, "await sSet(RUECK_KEY,"), zeile(BW, "await sSet(FAELLE_KEY,")], "raison": "« Rückgängig » d'une reprise de semaine, d'un retour WhatsApp ou d'un cas clos : l'image d'avant se remet si rien n'a changé depuis ; motif et Verlauf ; inverse des gestes de toujours"}),
 ("einsatz", {"id": "einsatzsteuerung.antwortWiederherstellen", "appels": [zeile(EP, "await sSet(FAELLE_KEY, { faeden: { ...alle, [schluessel]: { antwort } } });", -1)], "raison": "« Rückgängig » d'une réponse retirée dans un fil de cas : elle redevient valable, le Verlauf garde les deux pas"}),
 ("koordination", {"id": "koordination.rueckweg1224", "appels": [zeile(KR, "const rueckweg = rueckTueren(")], "raison": "« Rückgängig » des tâches, objectifs, rapports, décisions et reports : l'image d'avant se remet si rien n'a changé depuis (rueckweg1224.js)"})]
NICHT = ("bestdurch", {"appels": [zeile(M + "bestaetigung/components/PlanGeoeffnetZeile.jsx", 'rpc("ma_plan_geoeffnet_lesen"')], "raison": "ma_plan_geoeffnet_lesen : lecture de qui a ouvert son plan"})
def d1(j, teil=None):
    for g in j["gestes"]:
        if g["id"] == "bestaetigung.abwesenheitAbgleichen" and FALL not in g["appels"]: g["appels"].insert(1, FALL)
    for t, x in TECH:
        if teil in (None, t): j["techniques"].append({**x, "teil": t} if teil is None else x)
    if teil in (None, NICHT[0]): j["nonEcritures"].append({**NICHT[1], "teil": NICHT[0]} if teil is None else NICHT[1])
p = f"{D}/D1.json"; j = lade(p); d1(j); schreibe(p, j)
for t in ("abwma", "bestdurch", "einsatz", "koordination"):
    p = f"{D}/d1-teile/{t}.json"; j = lade(p)
    try: d1(j, t); schreibe(p, j)
    except AssertionError:   # mis en page à la main : insertion de texte en tête des listes
        raw = open(p).read(); s = lambda x: "\n    " + json.dumps(x, ensure_ascii=False) + ","
        def rein(raw, k, xs): a = f'"{k}": ['; assert raw.count(a) == 1, (p, k); return raw.replace(a, a + "".join(s(x) for x in xs))
        raw = rein(raw, "techniques", [x for q, x in TECH if q == t])
        if NICHT[0] == t:
            raw = rein(raw, "nonEcritures", [NICHT[1]]); i = raw.index('"id": "bestaetigung.abwesenheitAbgleichen"'); k = raw.index('"appels": [', i) + len('"appels": ['); raw = raw[:k] + json.dumps(FALL) + ", " + raw[k:]
        json.loads(raw); open(p, "w").write(raw)

# ---------- D2 ----------
D2 = {
 "dokumentation/repository.js": "lohnMarke : l'empreinte des quatre magasins de la paie décide si le dernier calcul (cinq minutes au plus) sert encore ; Kraftstoff, Fuhrpark et Pfändung sont lus avant ; une lecture tombée est marquée ; lecture seule.",
 "ln/anfrageRepository.js": "state:ln n'est relu que si la personne a des demandes ouvertes ; aucune écriture de plus.",
 "ln/components/LnStrukturSicht.jsx": "les boutons du Zwilling (ZwillingHier) sous les jours sans Leistungsnachweis ; affichage.",
 "ln/rechnungFehltStand.js": "rechnungFehltJetzt rend la liste en mémoire hors de React ; aucune écriture.",
 "ln/zwillingLn1225.js": "les jours sans LN comme choses du Zwilling (ln:<Montag>:<Kasten>-<Tag>) ; pur.",
 "projekte/components/BogenBitte.jsx": "sans Bogen, une demande part à l'Einsatzleitung (une cloche, un identifiant par demande) et se reprend par « Rückgängig ».",
 "projekte/components/KontrolleErfassung.jsx": "sa propre feuille de style, l'aperçu de photo exporté, une phrase quand une photo ne s'affiche pas ; mêmes écritures qu'hier.",
 "projekte/components/KontrolleVorbereiten.jsx": "sans Bogen, la demande BogenBitte remplace l'impasse ; aucune écriture propre.",
 "projekte/repository.js": "nachtragBild1224 et nachtragZurueckstellen : la décision d'un Nachtrag se reprend à l'image d'avant, motif obligatoire, droit nachtrag_entscheiden, Verlauf, cloches retirées.",
 "projektierung/components/ProjektierungBereich.jsx": "un jour ou un lieu du plan ouvert qui change au Wochenplan change la tâche « Material bereitstellen » ; l'enregistrement donne les semaines et dit quand la tâche n'a pas pu se créer.",
 "projektierung/materialAufgabe1225.js": "une tâche ouverte « Material bereitstellen » par numéro de plan, avec quantité, jour et lieu, par koordinationRepository.todoSpeichern ; clé éteinte : rien.",
 "projektierung/planBedarf1225.js": "le matériel qu'un plan demande, en court, et ce qui en reste ouvert ; pur.",
 "projektierung/repository.js": "la ligne d'index porte le besoin de matériel ; enregistrer, supprimer et refaire l'index accordent la tâche ; bedarfNachlesen lit seulement.",
 "tagesbericht/components/DiktatKnopf.jsx": "les états du moteur sur l'appareil et les mots peu sûrs ; rien n'est gardé en plus.",
 "tagesbericht/components/DiktatPruefen.jsx": "la phrase dictée avec ses mots peu sûrs à vérifier avant de la prendre ; aucune écriture propre.",
 "tagesbericht/diktat.js": "le chemin du moteur sur l'appareil (diktatGeraet), sa permission demandée et retenue sur l'appareil.",
 "tagesbericht/diktatGeraet.js": "clé tagesbericht:diktat_geraet_1225 : le moteur de Wily chargé à la demande, le son reste sur l'appareil, rien n'est stocké.",
 "tagesbericht/diktatPruefen.js": "les mots peu sûrs d'une dictée, trouvés dans la réponse du moteur ; pur."}
lose = {p: lade(p) for p in sorted(glob.glob(f"{D}/d2-lots/*.json"))}
R2 = lade(f"{D}/registre-lecture.json")["fichiers"]
import os
def pfad(f):
    if os.path.exists(M + f): return M + f
    b = f.split("/")[-1]; t = [x for x in glob.glob(M + f.split("/")[0] + "/**/" + b, recursive=True) if "__tests__" not in x]; assert len(t) == 1, (f, t); return t[0]
NEUER_LOT = {"ln": "ln1", "projekte": "projekte1", "projektierung": "projektierung1", "tagesbericht": "tagesbericht1", "dokumentation": "ln1"}
for f, c in D2.items():
    P = pfad(f); q = next((p for p, j in lose.items() if P in j["fichiers"]), None)
    if P in R2 and max(x[1] for x in R2[P]["tranches"]) >= n(P): print("déjà", P); continue
    q = q or f"{D}/d2-lots/{NEUER_LOT[f.split('/')[0]]}.json"
    lose[q]["fichiers"][P] = eintrag(lose[q]["fichiers"].get(P), P, c)
DR, LM, LR, PR, PB = M + "dokumentation/repository.js", M + "ln/managementRepository.js", M + "ln/rechnungRepository.js", M + "projekte/repository.js", M + "projektierung/components/ProjektierungBereich.jsx"
def suche(art, probe):
    t = [(p, x) for p, j in lose.items() for x in j[art] if probe(x)]; assert len(t) == 1, (art, len(t)); return t[0][1]
x = suche("lectures", lambda x: DR + ":724" in x["appels"]); x["appels"] = [a for a in x["appels"] if a not in (DR + ":724", DR + ":736")] + [zeile(DR, "kraftstoffRepository.lohnabzuege(k)"), zeile(DR, "fpm.fuhrparkAbzugRepository.bestaetigte()"), zeile(DR, "pfaendungRepository.stand()")]
x["raison"] = x["raison"].replace("kraftstoffRepository.lohnabzuege)", "kraftstoffRepository.lohnabzuege, pfaendungRepository.stand)")
suche("lectures", lambda x: x["raison"].startswith("Lectures des collecteurs/lecteurs"))["appels"].append(zeile(DR, "await entscheidungRepository.liste()"))
suche("techniques", lambda x: x.get("id") == "ln.tech.seedDemo")["appels"].append(zeile(LM, 'sSet("file:kfd-demo-ln7"'))
suche("gestes", lambda x: x["id"] == "ln.rechnungBestaetigenMitPlan")["appels"].append(zeile(LR, "await sSet(RECHNUNG_ZUORDNUNG_KEY, neu);"))
suche("lectures", lambda x: x["raison"].startswith("laden à l'ouverture d'un dossier"))   # le même lot porte la lecture neuve
for p, j in lose.items():
    if any(x["raison"].startswith("laden à l'ouverture d'un dossier") for x in j["lectures"]): j["lectures"].append({"appels": [zeile(PB, "projektierungRepository.auflisten().catch(() => null), eintrag")], "raison": "auflisten : la ligne d'index du plan ouvert, avant d'accorder la tâche « Material bereitstellen »"})
    if any(x.get("id") == "projekte.tech.nachtragNummernKlaeren" for x in j["techniques"]):
        i = int(zeile(PR, "await sSeriell(NACHTRAG_KEY, async () => {", -1).split(":")[1]); L = open(PR).read().split("\n"); a = next(k + 1 for k, l in enumerate(L) if "nachtrag_zurueckgestellt" in l)
        j["techniques"].append({"id": "projekte.tech.nachtragZurueckstellen", "appels": [f"{PR}:{k}" for k in range(a - 12, a + 3) if any(m in L[k - 1] for m in ("await sSeriell(NACHTRAG_KEY", "await sSet(NACHTRAG_KEY", "await logEreignis(", "zurueckziehenAlle("))], "raison": "« Rückgängig » d'une décision de Nachtrag : l'image d'avant se remet si rien n'a changé, motif obligatoire, droit nachtrag_entscheiden ; inverse du geste « Nachtrag entscheiden »"})
for p, j in lose.items(): schreibe(p, j)

# ---------- D5 : les portes du Zwilling (src/lib/zwilling/loesen) mènent à des portes qui existent ----------
p = f"{D}/d5bis/D5-erzeugt.json"; j = lade(p); K = "encore sans Ablauf : le geste est celui de l'écran, la porte ne fait que l'appeler"
VR = M + "zwillingRegler/components/VerteilungRegler.jsx"; g = next(x for x in j["gestes"] if x["id"] == "zwillingRegler.traeger_setzen"); g["wo"].append(zeile(VR, 'data-geste="traeger-aufheben"'))
def t(titel, grund, wo): j["techniques"].append({"titel": titel, "grund": grund, "wo": wo})
t("Eine Glocke je Person (loesen/erinnern.js)", "« Erinnern » du Zwilling sans la porte du serveur : une cloche par personne qui nomme toutes ses choses ; reprise par « Rückgängig » ; aucun cran ne monte", [zeile(Z + "erinnern.js", "await repo.sende({ id, an, typ: meldung.typ")])
t("Kopie auf dem Gerät (loesen/konto-liste.js)", "la liste gardée du compte (josan_gedaechtnis) a sa copie sur l'appareil ; sans réseau elle attend là", [zeile(Z + "konto-liste.js", "function legen(wer, x)")])
t("Mitteilungen lesen und beantworten (loesen/post.js)", "state:msgs : « gelesen » et une réponse par personne, mêmes thèmes du profil et même cloche que Team › Chats ; la réponse non lue se reprend ; " + K, [zeile(Z + "post.js", "const schreiben = async (f)")])
t("Verlauf und Glocke der Büro-Türen (loesen/u-buero-tueren.js)", "chaque porte du bureau laisse sa ligne au Verlauf, sonne une fois et retire sa cloche au retour ; " + K, [zeile(Z + "u-buero-tueren.js", "async spur(z)"), zeile(Z + "u-buero-tueren.js", "async glocke(n)"), zeile(Z + "u-buero-tueren.js", "async glockeWeg(id)")])
t("Tankbeleg und Leistungsnachweis erinnern (loesen/u-erinnern-tueren.js)", "la ligne de Verlauf du rappel, et le retour : les demandes de Leistungsnachweis posées par ce rappel se ferment (lnAnfrageRepository.erledigen)", [zeile(Z + "u-erinnern-tueren.js", "const spur = async (e)"), zeile(Z + "u-erinnern-tueren.js", "lnAnfrageRepository.erledigen(")])
t("Personalnummer und Lohn-Anfragen (loesen/u-lohn-*.js)", "la Personalnummer manquante passe par la porte de Wily, l'ancienne valeur se remet ; les demandes envoyées aux personnes se retirent au retour ; aucun montant ici ; " + K, [zeile(Z + "u-lohn-schritte-tueren.js", "const r = await P.setzen(a)"), zeile(Z + "u-lohn-tueren.js", "await repo.zurueckziehen(id)")])
t("Erinnerung an ein Profil (loesen/u-meldungen-tueren.js)", "une cloche par profil ; les mêmes lignes le même jour remplacent la cloche au lieu d'en ajouter une", [zeile(Z + "u-meldungen-tueren.js", "const id = `zw-erinnerung:")])
t("Glocken und Wochenhaken der Plan-Türen (loesen/u-plan-tueren.js)", "le rappel sonne et se retire ; le Haken de la semaine (state:conf) suit les réponses une à une, comme l'écran « Unbestätigt » ; " + K, [zeile(Z + "u-plan-tueren.js", "async sende(n)"), zeile(Z + "u-plan-tueren.js", "async zurueckziehen(ids)"), zeile(Z + "u-plan-tueren.js", 'await sSeriell("state:conf"')])
t("Fahrzeug, Glocke und Aufgabe der Ressourcen-Türen (loesen/u-ressourcen-tueren.js)", "un champ du véhicule change par fuhrparkRepository.speichern, refusé si le véhicule a changé ; la cloche et la tâche posées se reprennent ; " + K, [zeile(Z + "u-ressourcen-tueren.js", "sende: async (n) =>"), zeile(Z + "u-ressourcen-tueren.js", "const fahrzeugAendern = async"), zeile(Z + "u-ressourcen-tueren.js", "rsTodoWeg: async")])
t("Verlauf der Baustellen-Adresse (loesen/u-stamm-tueren.js)", "l'adresse d'une Baustelle s'écrit par la même porte que l'écran ; ici sa ligne de Verlauf ; " + K, [zeile(Z + "u-stamm-tueren.js", "async spur(baustelle")])
schreibe(p, j)

# ---------- Paie ----------
LO = {
 "modules/lohn/abzugVerfuegbar.js": "ce qu'une Pfändung retient n'est plus libre pour un Vorschuss ; pur.",
 "modules/lohn/bueroEinsaetze.js": "la carte des statuts sort les jours d'absence (statusMapOhneAbwesende) avec les Anträge, Freigaben, Abschlüsse et la Durchführung ; lecture seule.",
 "modules/lohn/components/LohnBereich.jsx": "la Pfändung est lue, neutre pour qui n'est pas au Lohn, avec sa Lohnart ; colonnes et marques Kurzarbeit / Schlechtwetter ; « War vor Ort » dit le VMA avant et après ; le Verlauf la montre par mois.",
 "modules/lohn/components/PruefassistentPanel.jsx": "le solde AZK inscrit contre le solde calculé, dit en une phrase ; affichage.",
 "modules/lohn/konditionen.js": "aufKonditionen : qui écoute apprend que les conditions appliquées ont changé ; une oreille qui tombe ne retient pas la paie ; rien n'est écrit.",
 "modules/lohn/logic.js": "les heures VMA d'un Ausfall suivent « War vor Ort » (avant et après par jour) ; la Pfändung se retient après Brutto, VMA et les autres retenues ; heures Kurzarbeit / Schlechtwetter et la Pfändung ont leur ligne au CSV et à DATEV ; pur.",
 "modules/lohn/lohnGruppeAbzuege.js": "le calcul de la Pfändung voyage avec les retenues regroupées par fiche ; pur.",
 "modules/lohn/lohnMonatQuelle.js": "useAbwesendQuellen lit Anträge, Freigaben et Abschlüsse sous lohn:abwesend_sofort_1224 ; tant qu'une lecture manque ou tombe, la carte reste telle quelle.",
 "modules/lohn/repository.js": "freigabenZuruecknehmen : plusieurs reprises en une seule écriture, mêmes verrous, Verlauf et cloche par personne ; ce qui a changé depuis reste et est rendu dans « nicht » ; chaque écriture d'une carte est le geste de cette carte (sSeriell).",
 "modules/lohn/sammelfreigabe.js": "les lectures de contrôle partent ensemble, la carte des Freigaben d'abord ; le mois peut se lire pendant ce temps (laden) ; Verlauf et cloches sortent après l'écriture, en un appel.",
 "modules/statistik/lohnkosten.js": "la part de paie sans charges patronales (VMA, suppléments libres) voyage à côté de la somme, déjà comprise dedans ; pur.",
 "modules/lohn/freigabeWartet.js": "glockenDanach : les cloches des Freigaben sortent l'une après l'autre, une reprise sonne après ; ne lève jamais.",
 "modules/lohn/kette1223/kette.js": "une Freigabe reprise par « Rückgängig » laisse la paie prête ; une reprise avec un vrai motif reste à trancher ; pur.",
 "modules/lohn/kette1223/lesen.js": "les semaines, les conditions et la Pfändung se lisent ensemble et sans la file de la paie ; les absences sortent de la carte ; Vorschuss « in Prüfung » compte comme demandé ; une Pfändung non lue : aucun résultat ; lecture seule.",
 "modules/lohn/pruefassistent.css.txt": "quatre règles de base du panneau ; sa mise en page est dans pruefRuhig1224.css."}
lots = {p: lade(p) for p in sorted(glob.glob(f"{D}/lohn/lot-*.registre.json"))}
for f, c in LO.items():
    P = "src/" + f; q = [p for p, j in lots.items() if P in j["fichiers"]]; assert len(q) == 1, (P, q); lots[q[0]]["fichiers"][P] = eintrag(lots[q[0]]["fichiers"][P], P, c)
for p, j in lots.items(): schreibe(p, j)
print("inscrit")
