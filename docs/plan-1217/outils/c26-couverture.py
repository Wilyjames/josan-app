#!/usr/bin/env python3
"""C26 — vérification de couverture V2 : section du concept → fichier(s)/export(s) de src/modules/v2 → test(s) → résultat.
Usage : python3 c26-couverture.py <dossier des JSON vitest (UTC-*.json, Berlin-*.json)> > rapport partiel (stdout).
Chaque test est désigné par (fichier de test, préfixe du titre de describe ou de it). Un test « prouve » une section si
au moins une assertion le désigne et que TOUTES ses assertions passent en UTC ET à Berlin."""
import json, os, re, sys, glob
R = '/home/user/josan-app'; V = 'src/modules/v2/'
T = lambda f, p: (f, p)
# (section, contenu, propriétaire, [fichier:export…], [tests], remarque)
ROWS = [
 ("1.1–1.4", "promesse, 4 décisions, usage, critère", "R-A", ["kern/vertrag.js:pruefeBedarf", "kern/verdikt.js:verdikt"],
  [T("kern/__tests__/kern.test.js", "kern · Formen des Vertrags"), T("kern/__tests__/kern.test.js", "kern · Verdikt")], "1.3 (usage quotidien) n'existe qu'à l'écran : voir §10"),
 ("2.1", "même jour, plusieurs questions, un verdict", "R-A", ["zeit/lage.js:frageSchluessel", "zeit/lage.js:gemeinsamerVerdikt"], [T("zeit/__tests__/zeit.test.js", "2.1")], ""),
 ("2.2", "les 69 Std. du lundi", "R-A", ["zeit/lage.js:bestaetigungsLuecke"], [T("zeit/__tests__/zeit.test.js", "2.2")], ""),
 ("2.3", "−53 et « 6 offen · machbar »", "R-A", ["zeit/lage.js:deckungUndMachbarkeit"], [T("zeit/__tests__/zeit.test.js", "2.3")], ""),
 ("2.4–2.5", "3 usages de la simulation, limites de la photographie", "R-A", ["zeit/lage.js:vergleichBericht", "zeit/lage.js:abhaengigeSchluesse"], [T("zeit/__tests__/zeit.test.js", "2.4")], ""),
 ("3.1–3.2", "12 capacités, 5 raisons (ADAPTATION)", "R-A", ["../../../docs/v2-1216/ADAPTATION.md"], [T("zeit/__tests__/zeit.test.js", "§20")], ""),
 ("3.3", "6 essais de recette", "R-A/R-C", ["l0/regeln.js:postenEinmal", "l0/regeln.js:gemeinsameTage", "l0/regeln.js:naechteDecken", "l0/regeln.js:stundenEinmal", "l0/regeln.js:wochenPaare", "l0/regeln.js:bestandEinmal"],
  [T("l0/__tests__/sechs-versuche.test.js", "a ·"), T("l0/__tests__/sechs-versuche.test.js", "b ·"), T("l0/__tests__/sechs-versuche.test.js", "c ·"), T("l0/__tests__/sechs-versuche.test.js", "d ·"), T("l0/__tests__/sechs-versuche.test.js", "e ·"), T("l0/__tests__/sechs-versuche.test.js", "f ·"), T("recette/__tests__/recette.test.js", "")], ""),
 ("3.4", "2 essais historiques rejoués (H1 = R04, H2 = R07)", "R-C/R-B", ["recette/katalog.js:HISTORISCH", "ressourcen/betten.js:bettenPruefen", "personal/motor.js:personalPruefen"],
  [T("recette/__tests__/recette.test.js", ""), T("personal/__tests__/motor.test.js", "R-B · qualifications à la date, repos")], "H1 : le catalogue de recette le dit encore « moteur livré — à rejouer » (test présent : motor.test R04, mais `test` non renseigné dans katalog.js)"),
 ("4.1–4.2", "évolution entre revues, parcours à conserver", "REPRISE", [], [], "documentaire ; aucun code attendu en V2 moteurs, à reprendre avec les écrans"),
 ("4.3", "correctif de couverture hotfix:abdeckung_1214 rejoué", "R-B", ["personal/lesen/personenLesen.js:personenLesen"], [T("personal/__tests__/lesen.test.js", "R-B · lecteur du personnel")], ""),
 ("4.4", "registre de livraison (documenté → codé → intégré → testé → activé → observé)", "REPRISE", [], [], "TROU : aucun registre par fonction (révision, module/écran, clés, profil, migration, cas, preuves) n'existe"),
 ("5.1, 5.4", "objets, identité et continuité", "R-A/T-A", ["kern/vertrag.js:pruefeSegment", "kern/verdikt.js:stabileId", "dossier/identitaet.js:zuordnen"],
  [T("kern/__tests__/kern.test.js", "kern · Formen des Vertrags"), T("dossier/__tests__/dossier.test.js", "R11 · identité")], ""),
 ("5.2", "schéma « Warum? »", "R-A/T-A", ["zeit/lage.js:abhaengigeSchluesse", "dossier/graph.js:abhaengigkeiten"], [T("zeit/__tests__/zeit.test.js", "2.4"), T("dossier/__tests__/dossier.test.js", "L1 ·")], "moteur seul ; le schéma affiché est §10"),
 ("5.3", "relations et validité", "R-A/T-A", ["zeit/vertraege.js:pruefeRelation", "zeit/vertraege.js:relationGiltAm", "dossier/beziehung.js:giltAm"], [T("zeit/__tests__/zeit.test.js", "§16.3"), T("dossier/__tests__/dossier.test.js", "Relation datée")], ""),
 ("5.5", "trois états de travail", "R-A", ["zeit/vertraege.js:ARBEITSSTAENDE"], [T("zeit/__tests__/zeit.test.js", "§16.3"), T("kern/__tests__/kern.test.js", "kern · Verdikt")], ""),
 ("6.1", "7 maillons", "R-A", ["zeit/zahlen.js:GLIEDER"], [T("zeit/__tests__/zeit.test.js", "§6.1")], ""),
 ("6.2", "2 axes de qualification", "R-A", ["l0/messung.js:messwert", "l0/messung.js:quelle"], [T("l0/__tests__/messung.test.js", "L0 · Einheiten"), T("l0/__tests__/messung.test.js", "L0 · Quellen")], ""),
 ("6.3", "3 calculs (exposition, marginal, combiné)", "R-A/T-A/T-B", ["zeit/zahlen.js:gewinnMarginal", "zeit/zahlen.js:gewinnKombiniert", "dossier/segmente.js:gewinn", "ziel/gewinn.js:gewinnRechnen"],
  [T("zeit/__tests__/zeit.test.js", "§6.3"), T("dossier/__tests__/segmente.test.js", "R10 et 6.3"), T("ziel/__tests__/ziel.test.js", "R10, 6.3")], ""),
 ("6.4", "tableau de bord et dénominateurs", "R-A", ["zeit/zahlen.js:kennzahl"], [T("zeit/__tests__/zeit.test.js", "§6.4")], ""),
 ("6.5", "échéance et couleur", "R-A", ["zeit/zahlen.js:fristStand", "zeit/zahlen.js:reihenfolge"], [T("zeit/__tests__/zeit.test.js", "§6.5")], ""),
 ("6.6", "rapprocher 2 indicateurs", "R-A", ["zeit/zahlen.js:angleichen"], [T("zeit/__tests__/zeit.test.js", "§6.6")], ""),
 ("6.7", "heures distinctes par service", "R-A/T-A", ["zeit/zahlen.js:stundenJeDienst", "dossier/segmente.js:exposition"], [T("zeit/__tests__/zeit.test.js", "§6.7"), T("dossier/__tests__/segmente.test.js", "6.7 ·")], ""),
 ("7.1–7.3", "calcul, construction, contraintes", "R-B", ["personal/motor.js:personalPruefen"], [T("personal/__tests__/motor.test.js", "R-B · affectation commune"), T("personal/__tests__/motor.test.js", "R-B · équipe indivisible"), T("personal/__tests__/motor.test.js", "R-B · qualifications")], ""),
 ("7.4", "faux résultats favorables", "R-B", ["personal/motor.js:personalPruefen"], [T("personal/__tests__/motor.test.js", "R-B · sources, doublons"), T("personal/__tests__/quellen.test.js", "R-B · câblage")], ""),
 ("7.5", "degré de certitude", "R-B", ["personal/motor.js:personalPruefen"], [T("personal/__tests__/motor.test.js", "R-B · sources, doublons")], ""),
 ("7.6", "prouver qu'une équipe existe", "R-B", ["personal/motor.js:personalPruefen", "personal/fragen.js:koennenTeilen"], [T("personal/__tests__/motor.test.js", "R-B · affectation commune"), T("personal/__tests__/fragen.test.js", "R-B · ch. 17.2")], ""),
 ("7.7", "nouveau chantier, A/B", "R-B", ["szenario/neueBaustelle.js:termineAusFenster", "szenario/neueBaustelle.js:vergleichAB", "szenario/gesamt.js:gesamtPruefen"],
  [T("szenario/__tests__/szenario.test.js", "R-B v2 · §7.7"), T("szenario/__tests__/szenario.test.js", "R-B v2 · personnel + ressources")], ""),
 ("7.8", "logement, matériel, mobilité, même calendrier", "R-C", ["ressourcen/betten.js:bettenPruefen", "ressourcen/material.js:materialPruefen", "ressourcen/fahrzeug.js:fahrzeugePruefen"],
  [T("ressourcen/__tests__/r-c-ressourcen.test.js", ""), T("ressourcen/__tests__/r-c-lesen.test.js", "")], ""),
 ("7.9", "justificatif de faisabilité", "R-B", ["szenario/nachweis.js:machbarkeitsNachweis", "szenario/nachweis.js:nachweisVeraltet"], [T("szenario/__tests__/szenario.test.js", "R-B v2 · §7.9")], ""),
 ("8.1–8.2", "jumeau inversé, ordre d'arbitrage", "T-B", ["ziel/varianten.js:zielSuche", "ziel/varianten.js:rang", "ziel/mandat.js:mandatLesen"],
  [T("ziel/__tests__/ziel.test.js", "8.1"), T("ziel/__tests__/ziel.test.js", "8.2"), T("ziel/__tests__/ziel.test.js", "ch. 09 · P0")], ""),
 ("8.3", "fragilité", "T-C", ["resilienz/fragilitaet.js:einzelpunkte", "resilienz/fragilitaet.js:reserve", "resilienz/ruptur.js:bruchstellen"],
  [T("resilienz/__tests__/stoerung09.test.js", "8.3"), T("resilienz/__tests__/ruptur.test.js", ""), T("resilienz/__tests__/buero.test.js", "")], ""),
 ("8.4", "options qui expirent", "T-C", ["resilienz/letzterMoment.js:letzterMoment", "resilienz/ruptur.js:fristMinute"], [T("resilienz/__tests__/letzterMoment.test.js", ""), T("resilienz/__tests__/ruptur.test.js", "Fristen")], ""),
 ("8.5", "niveau stratégique direction", "T-B", ["ziel/strategie.js:strategieVergleich"], [T("ziel/__tests__/vague2.test.js", "8.5")], ""),
 ("9.1–9.2", "état de départ, ce que comprend le moteur", "R-B", ["szenario/krise.js:kriseVerstehen"], [T("szenario/__tests__/krise.test.js", "R-B v2 · §9.1"), T("ziel/__tests__/ziel.test.js", "ch. 09.2")], ""),
 ("9.3", "trois plans", "R-B/T-B", ["szenario/krise.js:guenstigsterPlan", "szenario/krise.js:planeVergleichen"], [T("szenario/__tests__/krise.test.js", "R-B v2 · §9.3"), T("ziel/__tests__/ziel.test.js", "ch. 09 · P0"), T("resilienz/__tests__/stoerung09.test.js", "9.3")], ""),
 ("9.4", "épreuve de résistance", "R-B/T-B/T-C", ["szenario/krise.js:stresstest", "ziel/probe.js:belastungsprobe"], [T("szenario/__tests__/krise.test.js", "R-B v2 · §9.4"), T("ziel/__tests__/ziel.test.js", "ch. 09.4"), T("resilienz/__tests__/stoerung09.test.js", "9.4")], ""),
 ("9.5–9.6", "chronologie, écran de 16 h 40 (données)", "R-B", ["szenario/krise.js:chronik", "szenario/krise.js:entscheidungsBild"], [T("szenario/__tests__/krise.test.js", "R-B v2 · §9.5")], "données de l'écran seulement ; l'écran est §10"),
 ("10.1–10.7", "écrans, gestes, Digitaler Zwilling 4 modes, Mein Zwilling bureau, terrain, Steuerung, états", "R-D → V2", [], [], "TROU : aucun écran ; maquette docs/v2-1216/maquette/index.html seulement ; aucun fichier hors src/modules/v2 n'importe la V2"),
 ("11.1", "responsabilité par résultat par profil", "R-B", ["szenario/profile.js:ergebnisVerantwortung", "szenario/profile.js:aufgabeStand"], [T("szenario/__tests__/profile.test.js", "§11.1")], ""),
 ("11.2", "jumeau des fonctions de bureau", "R-B/T-C/R-C", ["szenario/profile.js:bueroZwilling", "resilienz/buero.js:bueroAbwesenheit", "ressourcen/buero.js:bueroPruefen"], [T("szenario/__tests__/profile.test.js", "§11.2"), T("resilienz/__tests__/buero.test.js", "")], ""),
 ("11.3", "passation et retour", "R-B", ["szenario/profile.js:passationAnlegen", "szenario/profile.js:rueckkehr"], [T("szenario/__tests__/profile.test.js", "§11.3")], ""),
 ("12.1", "événements entre modules", "R-C", ["propagation/ereignisse.js:EREIGNISSE", "propagation/ereignisse.js:ereignisseAusVerdikten"], [T("propagation/__tests__/propagation.test.js", "§12.1")], ""),
 ("12.2", "un dossier par incident", "R-C/T-A", ["propagation/dossier.js:dossiersBilden", "dossier/vorfall.js:vorfaelleBuendeln"], [T("propagation/__tests__/propagation.test.js", "§12.2"), T("dossier/__tests__/segmente.test.js", "R22 ·")], ""),
 ("12.3", "règles de notification", "R-C", ["propagation/benachrichtigung.js:signaleBilden"], [T("propagation/__tests__/propagation.test.js", "§12.3")], "signaux formés, aucun envoi : le raccord à SIGNALE reste à faire"),
 ("13.1–13.6", "horizons, 4 dates, fiabilité, prévisions, prévision juste, semaine illisible", "R-A/T-D", ["zeit/zeitachse.js:horizontVon", "zeit/zeitachse.js:fakt", "zeit/zeitachse.js:quelleBewerten", "zeit/zeitachse.js:prognose", "zeit/zeitachse.js:prognoseGegenIst", "zeit/zeitachse.js:naechsteWoche", "gedaechtnis/nachspielen.js:wertZumZeitpunkt"],
  [T("zeit/__tests__/zeit.test.js", "§13"), T("kern/__tests__/kern.test.js", "kern · Berlin")], ""),
 ("14.1–14.2", "dossier de décision, cycle de vie", "T-A", ["dossier/entscheidung.js:dossierOeffnen", "dossier/entscheidung.js:uebergang", "dossier/einsatzDossier.js:einsatzDossier"],
  [T("dossier/__tests__/entscheidung.test.js", "Identifiants stables"), T("dossier/__tests__/dossier.test.js", "Dossier d")], ""),
 ("14.3", "validation juste avant application", "T-A", ["ausfuehrung/vorpruefung.js:vorAnwendung"], [T("ausfuehrung/__tests__/wirkung.test.js", "14.3"), T("ausfuehrung/__tests__/ausfuehren.test.js", "R15 ·"), T("ausfuehrung/__tests__/ausfuehren.test.js", "Banc 2"), T("ausfuehrung/__tests__/ausfuehren.test.js", "Banc 3")], ""),
 ("14.4", "reprise d'une opération partielle", "T-A", ["ausfuehrung/wiederaufnahme.js:verzichten", "ausfuehrung/ausfuehren.js:ausfuehren"], [T("ausfuehrung/__tests__/ausfuehren.test.js", "Banc 1"), T("ausfuehrung/__tests__/ausfuehren.test.js", "R20 ·")], ""),
 ("14.5", "niveau 4 observé", "T-D", ["autonomie/katalog.js:katalogStand", "gedaechtnis/lesen/register.js:spurLesen"], [T("autonomie/__tests__/zulaessigkeit.test.js", "R56"), T("gedaechtnis/__tests__/register-profil.test.js", "")], ""),
 ("14.6", "autorisation par geste", "T-D/T-A", ["autonomie/zulaessigkeit.js:gesteZulaessig", "ausfuehrung/tore.js:torPruefen"], [T("autonomie/__tests__/zulaessigkeit.test.js", "§14.6"), T("autonomie/__tests__/zulaessigkeit.test.js", "R59"), T("ausfuehrung/__tests__/tore.test.js", "")], ""),
 ("14.7", "action ≠ résultat", "T-A", ["ausfuehrung/wirkung.js:aktionUndErgebnis", "ausfuehrung/wirkung.js:verfolgung"], [T("ausfuehrung/__tests__/wirkung.test.js", "14.7"), T("ausfuehrung/__tests__/wirkung.test.js", "R57"), T("ausfuehrung/__tests__/wirkung.test.js", "R58")], ""),
 ("15.1", "mémoire de résultat (+ alignement des semaines)", "T-D", ["gedaechtnis/wochen.js:methodenVergleich", "gedaechtnis/beweis.js:hebelBewerten", "gedaechtnis/nachspielen.js:wochenRejeu", "gedaechtnis/profil.js:profilGedaechtnis"],
  [T("gedaechtnis/__tests__/wochen-q6.test.js", ""), T("gedaechtnis/__tests__/beweis.test.js", "")], ""),
 ("15.2", "fiche d'une leçon", "T-D", ["gedaechtnis/lektion.js:lektionAnlegen"], [T("gedaechtnis/__tests__/register-profil.test.js", "§15.2")], ""),
 ("15.3", "Josan-Assistent (logique, lecture)", "T-D", ["gedaechtnis/assistent.js:antwortRahmen"], [T("gedaechtnis/__tests__/register-profil.test.js", "§15.3")], "logique seule ; l'accès dans l'Assistent est un écran (§10) et AssistentFrage.jsx est gelé"),
 ("16.1–16.2", "architecture fonctionnelle, où construire", "R-A", ["kern/index.js", "l0/index.js"], [T("kern/__tests__/kern.test.js", "kern · Reinheit"), T("__tests__/keine-paie.test.js", "")], "couche pure en place ; les « extensions délimitées » dans les modules métier (16.2, col. 3) ne sont pas branchées"),
 ("16.3", "contrats de données", "R-A", ["zeit/vertraege.js:pruefeFakt", "zeit/vertraege.js:pruefeSlot", "zeit/vertraege.js:operationEinmal"], [T("zeit/__tests__/zeit.test.js", "§16.3")], "formes en mémoire seulement (pas de migration, voulu par 16.3)"),
 ("16.4", "calcul et performance", "T-B", ["ziel/suche.js:komponenten"], [T("ziel/__tests__/vague2.test.js", "découpage en groupes")], "TROU partiel : résultat tardif ignoré (R28), interruption/progression, mesure médiane/p95 (300 ms / 5 s) : aucun test ; scripts/v2-ziel/perf.mjs non testé"),
 ("16.5", "droits, confidentialité, audit", "R-C", ["propagation/sichtbarkeit.js:verdiktFuer", "propagation/sichtbarkeit.js:fuerKanal", "propagation/sichtbarkeit.js:auditEintrag"], [T("propagation/__tests__/propagation.test.js", "§16.5")], ""),
 ("16.6", "compatibilité, réversibilité (clé AUS = identique)", "tous", ["personal/schalter.js:v2PersonalAn", "ressourcen/index.js:v2RessourcenAn", "propagation/index.js:v2PropagationAn", "szenario/schalter.js:v2SzenarioAn"],
  [T("personal/__tests__/lesen.test.js", "R-B · clé"), T("szenario/__tests__/schalter.test.js", ""), T("ausfuehrung/__tests__/ausfuehren.test.js", "R33"), T("autonomie/__tests__/zulaessigkeit.test.js", "R33"), T("zeit/__tests__/zeit.test.js", "pureté, paie, AUS")], "vrai par construction tant qu'aucun écran n'importe la V2 ; à reprouver à chaque raccord"),
 ("16.7", "raccordements précis", "REPRISE", [], [], "TROU : aucun raccordement (Deckung, Machbarkeit, Lage, Ziele, Vergleich, Abläufe…) ; `git grep modules/v2` hors v2 = 0"),
 ("16.8", "recalculer / nouvel accord", "R-A/T-A", ["zeit/vertraege.js:neuBewerten", "ausfuehrung/vorpruefung.js:vorAnwendung"], [T("zeit/__tests__/zeit.test.js", "§16.8"), T("ausfuehrung/__tests__/wirkung.test.js", "14.3")], ""),
 ("17.1–17.4", "ordre, 1re tranche, déploiement, pilote", "REPRISE", ["personal/fragen.js:koennenTeilen"], [T("personal/__tests__/fragen.test.js", "R-B · ch. 17.2")], "moteur de la question 17.2 seul ; tranche 17.2 à l'écran, déploiement 17.3 et pilote 17.4 : TROU"),
 ("18.1–18.4", "recette (60 cas)", "R-C + tous", ["recette/katalog.js:FAELLE"], [T("recette/__tests__/recette.test.js", "")], "voir tableau des cas R01–R60"),
 ("18.5", "preuves par livraison", "R-C", ["recette/katalog.js:lieferNachweis"], [T("recette/__tests__/recette.test.js", "§18.5")], ""),
 ("18.6", "mesurer l'intérêt pour Josan", "T-D", ["gedaechtnis/nutzen.js:nutzenMessen"], [T("gedaechtnis/__tests__/register-profil.test.js", "§18.6")], ""),
 ("19.1–19.3", "arbitrages, glossaire, lancement", "R-A", ["zeit/glossar.js:GLOSSAR", "zeit/glossar.js:ARBITRAGE"], [T("zeit/__tests__/zeit.test.js", "§19")], "19.1 : décisions encore ouvertes pour la Chefin (REPRISE §7)"),
 ("20.x", "références vérifiables", "tous", ["../../../docs/v2-1216/ADAPTATION.md"], [T("zeit/__tests__/zeit.test.js", "§20")], ""),
]

def lade(d):
    res = {}
    for tz in ("UTC", "Berlin"):
        for f in sorted(glob.glob(f"{d}/{tz}-*.json")):
            try: j = json.load(open(f))
            except Exception: continue
            for tr in j["testResults"]:
                n = tr["name"].replace(R + "/", "")
                for a in tr["assertionResults"]:
                    res.setdefault((tz, n), []).append((" > ".join(a.get("ancestorTitles", []) + [a["title"]]), a["status"]))
    return res

def existe(spec):
    f, _, e = spec.partition(":")
    p = os.path.normpath(os.path.join(R, V, f))
    if not os.path.exists(p): return False
    if not e: return True
    return re.search(rf"export (async )?(function|const|class) {re.escape(e)}\b", open(p).read()) is not None

def statut(res, f, pre):
    out = {}
    for tz in ("UTC", "Berlin"):
        a = [s for (t, s) in res.get((tz, V + f), []) if any(part.startswith(pre) or pre in part for part in t.split(" > "))] if pre else [s for (t, s) in res.get((tz, V + f), [])]
        out[tz] = (sum(1 for s in a if s == "passed"), len(a))
    return out

if __name__ == "__main__":
    res = lade(sys.argv[1])
    print("| § | Contenu | Prop. | Fichier(s) : export(s) | Test(s) | UTC | Berlin | Verdict | Remarque |")
    print("|---|---|---|---|---|---|---|---|---|")
    for sec, inh, own, files, tests, rem in ROWS:
        fok = all(existe(x) for x in files)
        miss = [x for x in files if not existe(x)]
        su = sb = (0, 0); okt = True; tl = []
        for f, pre in tests:
            s = statut(res, f, pre)
            su = (su[0] + s["UTC"][0], su[1] + s["UTC"][1]); sb = (sb[0] + s["Berlin"][0], sb[1] + s["Berlin"][1])
            good = s["UTC"][1] > 0 and s["UTC"][0] == s["UTC"][1] and s["Berlin"][1] > 0 and s["Berlin"][0] == s["Berlin"][1]
            okt &= good
            tl.append(f"`{f.split('/')[0]}/{f.split('/')[-1]}`" + (f" « {pre} »" if pre else "") + ("" if good else " ✗"))
        if not files and not tests: v = "TROU"
        elif not tests: v = "TROU (sans test)"
        elif miss: v = "TROU (fichier/export absent : " + ", ".join(miss) + ")"
        elif not okt: v = "TROU (test absent ou rouge)"
        elif rem.startswith("TROU"): v = "partiel"
        else: v = "couvert"
        fs = "<br>".join(f"`{x}`" for x in files) or "—"
        print(f"| {sec} | {inh} | {own} | {fs} | {'<br>'.join(tl) or '—'} | {su[0]}/{su[1]} | {sb[0]}/{sb[1]} | {v} | {rem} |")
