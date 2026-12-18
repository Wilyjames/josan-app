# C26 — Vérification de couverture de la V2 (concept ch. 01–20)

Fenêtre C (session_016ocQJXmhffccMSMvcKJwi6), 18.12.2026. Contrôle fait ligne par ligne, sans se fier aux rapports. Pour chaque section : le fichier existe, l'export cité existe, le test qui la prouve existe, et ce test passe en UTC **et** à Berlin.
Outil reproductible : `docs/plan-1217/outils/c26-couverture.py` (`C26_WT=<worktrees> python3 … <dossiers de JSON vitest>`).

## Code vérifié (lu, pas fusionné)

| Branche | sha | Ce qu'elle apporte |
|---|---|---|
| reprise/pose-1217-k | 539d7a079a | moteurs V2 (pose j) + écrans 17.2 / Vergleich / Krise / Selbst (v2-ecrans @ 1b1bd2249e) + raccord LOTS 1–2 (anschluss, 16.7, 16.8, 16.4) |
| reprise/v2-ecrans-1217 | fb1accde31 | + couche Stadt « Verdikte auf den Baustellen » (pas encore dans pose-k) |
| reprise/v2-raccord-1217 | 93d2127881 | + LOT 3 : registre de livraison 4.4 (pas encore dans pose-k) |
| reprise/v2-selbst-1217 | 47888f5455 | Fälle je Bereich (migration 20261218150000 écrite, non posée) |
| reprise/v2-recette-1217 | c9867e4f69 | grille R01–R60 : 9 tests rejoués (rejeu-1218), R34 navigateur, catalogue renseigné (WIP) |

## Tests lancés (un fichier à la fois, --maxWorkers=1, TZ=UTC puis TZ=Europe/Berlin, JSON)

| Lieu | Fichiers | UTC | Berlin | Rouges |
|---|---|---|---|---|
| pose-1217-k : `src/modules/v2` entier | 52 | 855/856 | 855/856 | `zeit/__tests__/zeit.test.js` « AUS = l'app identique : aucun fichier hors src/modules/v2 n'importe v2 » (ligne 290) |
| v2-selbst-1217 : `ansicht/selbst/__tests__/*` (unitaire, PGlite, Chromium) | 3 | 36/36 | 36/36 | — |
| v2-recette-1217 : recette, rejeu-1218, r34-maquette-browser, ziel ×2, gedaechtnis/reinheit, keine-paie | 7 | 210/210 | 210/210 | — |
| v2-raccord-1217 : `anschluss/__tests__/registre-1217.test.js` | 1 | vert | vert | — |
| v2-ecrans-1217 : `ansicht/__tests__/stadt-1217.test.jsx` | 1 | vert | vert | — |

**Le rouge (à corriger avant la pose k).** Le garde de `zeit.test.js:290` cherche le texte `modules/v2/` dans les fichiers hors `src/modules/v2`.
- Il signale `src/__tests__/design.klassen-existieren.test.js:95`. Ce test LIT le CSS V2 par son chemin ; ce n'est pas un import.
- Il ne voit pas les vrais imports relatifs des hôtes :
  - `zwillingRegler/leitstand/Leitstand.jsx:350` (V2LageKopf) ;
  - `zwillingRegler/etape7/ReglerSeite.jsx:520` (V2Vergleich, V2Krise, V2Selbst) ;
  - `zwillingRegler/f5bAppHosts.js:12` (planHost).

Le test est donc périmé dans les deux sens. Le code n'est pas en cause : les bancs ③ des écrans prouvent « clé AUS = rien rendu ». Ce test est le seul rouge de la vérification.

## Tableau section → fichier(s) → test(s) → résultat

Verdicts : **couvert** = code + test vert dans les deux fuseaux ; **partiel** = code et test verts, mais une partie de la section n'existe pas (dit en remarque) ; **TROU** = rien, ou test rouge ; **hors code** = section documentaire. Les colonnes UTC/Berlin comptent les assertions des tests désignés. Un test désigné vide ou rouge marque le test d'un ✗.

| § | Contenu | Prop. | Fichier(s) : export(s) | Test(s) | UTC | Berlin | Verdict | Remarque |
|---|---|---|---|---|---|---|---|---|
| 1.1–1.4 | promesse, 4 décisions, usage, critère | R-A | `kern/vertrag.js:pruefeBedarf`<br>`kern/verdikt.js:verdikt` | `kern/kern.test.js` « kern · Formen des Vertrags »<br>`kern/kern.test.js` « kern · Verdikt » | 8/8 | 8/8 | partiel | partiel : moteurs couverts ; 1.3 (usage quotidien) suppose les écrans §10 encore incomplets |
| 2.1 | même jour, plusieurs questions, un verdict | R-A | `zeit/lage.js:frageSchluessel`<br>`zeit/lage.js:gemeinsamerVerdikt` | `zeit/zeit.test.js` « 2.1 » | 1/1 | 1/1 | couvert |  |
| 2.2 | les 69 Std. du lundi | R-A | `zeit/lage.js:bestaetigungsLuecke` | `zeit/zeit.test.js` « 2.2 » | 2/2 | 2/2 | couvert |  |
| 2.3 | −53 et « 6 offen · machbar » | R-A | `zeit/lage.js:deckungUndMachbarkeit` | `zeit/zeit.test.js` « 2.3 » | 1/1 | 1/1 | couvert |  |
| 2.4–2.5 | 3 usages de la simulation, limites de la photographie | R-A | `zeit/lage.js:vergleichBericht`<br>`zeit/lage.js:abhaengigeSchluesse` | `zeit/zeit.test.js` « 2.4 » | 1/1 | 1/1 | couvert |  |
| 3.1–3.2 | 12 capacités, 5 raisons (ADAPTATION) | R-A | `../../../docs/v2-1216/ADAPTATION.md` | `zeit/zeit.test.js` « §20 » | 1/1 | 1/1 | couvert |  |
| 3.3 | 6 essais de recette | R-A/R-C | `l0/regeln.js:postenEinmal`<br>`l0/regeln.js:gemeinsameTage`<br>`l0/regeln.js:naechteDecken`<br>`l0/regeln.js:stundenEinmal`<br>`l0/regeln.js:wochenPaare`<br>`l0/regeln.js:bestandEinmal` | `l0/sechs-versuche.test.js` « a · »<br>`l0/sechs-versuche.test.js` « b · »<br>`l0/sechs-versuche.test.js` « c · »<br>`l0/sechs-versuche.test.js` « d · »<br>`l0/sechs-versuche.test.js` « e · »<br>`l0/sechs-versuche.test.js` « f · »<br>`recette/recette.test.js` | 70/70 | 70/70 | couvert |  |
| 3.4 | 2 essais historiques rejoués (H1 = R04, H2 = R07) | R-C/R-B | `recette/katalog.js:HISTORISCH`<br>`ressourcen/betten.js:bettenPruefen`<br>`personal/motor.js:personalPruefen` | `recette/recette.test.js`<br>`personal/motor.test.js` « R-B · qualifications à la date, repos » | 50/50 | 50/50 | couvert | H1 : le catalogue de recette le dit encore « moteur livré — à rejouer » (test présent : motor.test R04, mais `test` non renseigné dans katalog.js) |
| 4.1–4.2 | évolution entre revues, parcours à conserver | REPRISE | — | — | 0/0 | 0/0 | hors code | documentaire : état des revues du 14–15.12 ; ce qui reste utile est repris par les sections 5–17 (aucun code propre attendu) |
| 4.3 | correctif de couverture hotfix:abdeckung_1214 rejoué | R-B | `personal/lesen/personenLesen.js:personenLesen` | `personal/lesen.test.js` « R-B · lecteur du personnel » | 4/4 | 4/4 | couvert |  |
| 4.4 | registre de livraison (documenté → codé → intégré → testé → activé → observé) | V2-RACCORD | `anschluss/index.js`<br>`../../../scripts/v2-registre/registre.mjs`<br>`../../../docs/v2-1216/REGISTRE-LIVRAISON.md` | `anschluss/registre-1217.test.js` | 6/6 | 6/6 | couvert | v2-raccord-1217 LOT 3 (93d2127881), pas dans pose-1217-k ; colonnes « Tests » et « C26 » encore « nicht gelesen » |
| 5.1, 5.4 | objets, identité et continuité | R-A/T-A | `kern/vertrag.js:pruefeSegment`<br>`kern/verdikt.js:stabileId`<br>`dossier/identitaet.js:zuordnen` | `kern/kern.test.js` « kern · Formen des Vertrags »<br>`dossier/dossier.test.js` « R11 · identité » | 6/6 | 6/6 | couvert |  |
| 5.2 | schéma « Warum? » | R-A/T-A | `zeit/lage.js:abhaengigeSchluesse`<br>`dossier/graph.js:abhaengigkeiten` | `zeit/zeit.test.js` « 2.4 »<br>`dossier/dossier.test.js` « L1 · » | 9/9 | 9/9 | couvert | moteur seul ; le schéma affiché est §10 |
| 5.3 | relations et validité | R-A/T-A | `zeit/vertraege.js:pruefeRelation`<br>`zeit/vertraege.js:relationGiltAm`<br>`dossier/beziehung.js:giltAm` | `zeit/zeit.test.js` « §16.3 »<br>`dossier/dossier.test.js` « Relation datée » | 5/5 | 5/5 | couvert |  |
| 5.5 | trois états de travail | R-A | `zeit/vertraege.js:ARBEITSSTAENDE` | `zeit/zeit.test.js` « §16.3 »<br>`kern/kern.test.js` « kern · Verdikt » | 8/8 | 8/8 | couvert |  |
| 6.1 | 7 maillons | R-A | `zeit/zahlen.js:GLIEDER` | `zeit/zeit.test.js` « §6.1 » | 1/1 | 1/1 | couvert |  |
| 6.2 | 2 axes de qualification | R-A | `l0/messung.js:messwert`<br>`l0/messung.js:quelle` | `l0/messung.test.js` « L0 · Einheiten »<br>`l0/messung.test.js` « L0 · Quellen » | 8/8 | 8/8 | couvert |  |
| 6.3 | 3 calculs (exposition, marginal, combiné) | R-A/T-A/T-B | `zeit/zahlen.js:gewinnMarginal`<br>`zeit/zahlen.js:gewinnKombiniert`<br>`dossier/segmente.js:gewinn`<br>`ziel/gewinn.js:gewinnRechnen` | `zeit/zeit.test.js` « §6.3 »<br>`dossier/segmente.test.js` « R10 et 6.3 »<br>`ziel/ziel.test.js` « R10, 6.3 » | 10/10 | 10/10 | couvert |  |
| 6.4 | tableau de bord et dénominateurs | R-A | `zeit/zahlen.js:kennzahl` | `zeit/zeit.test.js` « §6.4 » | 3/3 | 3/3 | couvert |  |
| 6.5 | échéance et couleur | R-A | `zeit/zahlen.js:fristStand`<br>`zeit/zahlen.js:reihenfolge` | `zeit/zeit.test.js` « §6.5 » | 2/2 | 2/2 | couvert |  |
| 6.6 | rapprocher 2 indicateurs | R-A | `zeit/zahlen.js:angleichen` | `zeit/zeit.test.js` « §6.6 » | 1/1 | 1/1 | couvert |  |
| 6.7 | heures distinctes par service | R-A/T-A | `zeit/zahlen.js:stundenJeDienst`<br>`dossier/segmente.js:exposition` | `zeit/zeit.test.js` « §6.7 »<br>`dossier/segmente.test.js` « 6.7 · » | 7/7 | 7/7 | couvert |  |
| 7.1–7.3 | calcul, construction, contraintes | R-B | `personal/motor.js:personalPruefen` | `personal/motor.test.js` « R-B · affectation commune »<br>`personal/motor.test.js` « R-B · équipe indivisible »<br>`personal/motor.test.js` « R-B · qualifications » | 12/12 | 12/12 | couvert |  |
| 7.4 | faux résultats favorables | R-B | `personal/motor.js:personalPruefen` | `personal/motor.test.js` « R-B · sources, doublons »<br>`personal/quellen.test.js` « R-B · câblage » | 11/11 | 11/11 | couvert |  |
| 7.5 | degré de certitude | R-B | `personal/motor.js:personalPruefen` | `personal/motor.test.js` « R-B · sources, doublons » | 8/8 | 8/8 | couvert |  |
| 7.6 | prouver qu'une équipe existe | R-B | `personal/motor.js:personalPruefen`<br>`personal/fragen.js:koennenTeilen` | `personal/motor.test.js` « R-B · affectation commune »<br>`personal/fragen.test.js` « R-B · ch. 17.2 » | 11/11 | 11/11 | couvert |  |
| 7.7 | nouveau chantier, A/B | R-B | `szenario/neueBaustelle.js:termineAusFenster`<br>`szenario/neueBaustelle.js:vergleichAB`<br>`szenario/gesamt.js:gesamtPruefen` | `szenario/szenario.test.js` « R-B v2 · §7.7 »<br>`szenario/szenario.test.js` « R-B v2 · personnel + ressources » | 7/7 | 7/7 | couvert |  |
| 7.8 | logement, matériel, mobilité, même calendrier | R-C | `ressourcen/betten.js:bettenPruefen`<br>`ressourcen/material.js:materialPruefen`<br>`ressourcen/fahrzeug.js:fahrzeugePruefen` | `ressourcen/r-c-ressourcen.test.js`<br>`ressourcen/r-c-lesen.test.js` | 39/39 | 39/39 | couvert |  |
| 7.9 | justificatif de faisabilité | R-B | `szenario/nachweis.js:machbarkeitsNachweis`<br>`szenario/nachweis.js:nachweisVeraltet` | `szenario/szenario.test.js` « R-B v2 · §7.9 » | 2/2 | 2/2 | couvert |  |
| 8.1–8.2 | jumeau inversé, ordre d'arbitrage | T-B | `ziel/varianten.js:zielSuche`<br>`ziel/varianten.js:rang`<br>`ziel/mandat.js:mandatLesen` | `ziel/ziel.test.js` « 8.1 »<br>`ziel/ziel.test.js` « 8.2 »<br>`ziel/ziel.test.js` « ch. 09 · P0 » | 36/36 | 36/36 | couvert |  |
| 8.3 | fragilité | T-C | `resilienz/fragilitaet.js:einzelpunkte`<br>`resilienz/fragilitaet.js:reserve`<br>`resilienz/ruptur.js:bruchstellen` | `resilienz/stoerung09.test.js` « 8.3 »<br>`resilienz/ruptur.test.js`<br>`resilienz/buero.test.js` | 27/27 | 27/27 | couvert |  |
| 8.4 | options qui expirent | T-C | `resilienz/letzterMoment.js:letzterMoment`<br>`resilienz/ruptur.js:fristMinute` | `resilienz/letzterMoment.test.js`<br>`resilienz/ruptur.test.js` « Fristen » | 12/12 | 12/12 | couvert |  |
| 8.5 | niveau stratégique direction | T-B | `ziel/strategie.js:strategieVergleich` | `ziel/vague2.test.js` « 8.5 » | 6/6 | 6/6 | couvert |  |
| 9.1–9.2 | état de départ, ce que comprend le moteur | R-B | `szenario/krise.js:kriseVerstehen` | `szenario/krise.test.js` « R-B v2 · §9.1 »<br>`ziel/ziel.test.js` « ch. 09.2 » | 3/3 | 3/3 | couvert |  |
| 9.3 | trois plans | R-B/T-B | `szenario/krise.js:guenstigsterPlan`<br>`szenario/krise.js:planeVergleichen` | `szenario/krise.test.js` « R-B v2 · §9.3 »<br>`ziel/ziel.test.js` « ch. 09 · P0 »<br>`resilienz/stoerung09.test.js` « 9.3 » | 29/29 | 29/29 | couvert |  |
| 9.4 | épreuve de résistance | R-B/T-B/T-C | `szenario/krise.js:stresstest`<br>`ziel/probe.js:belastungsprobe` | `szenario/krise.test.js` « R-B v2 · §9.4 »<br>`ziel/ziel.test.js` « ch. 09.4 »<br>`resilienz/stoerung09.test.js` « 9.4 » | 22/22 | 22/22 | couvert |  |
| 9.5–9.6 | chronologie, écran de 16 h 40 (données) | R-B | `szenario/krise.js:chronik`<br>`szenario/krise.js:entscheidungsBild` | `szenario/krise.test.js` « R-B v2 · §9.5 » | 4/4 | 4/4 | couvert | données de l'écran seulement ; l'écran est §10 |
| 10.1 | architecture de navigation (Lage / Digitaler Zwilling / Mein Zwilling / Steuerung, liens profonds, retour) | V2 | `ansicht/V2LageKopf.jsx`<br>`ansicht/V2Dossier.jsx` | `ansicht/ecrans-172-1217.test.jsx` « ④ » | 4/4 | 4/4 | partiel | partiel : Lage → Dossier seulement ; lien Wochenplan → dossier avec date/chantier/vacation et retour aux filtres non prouvés |
| 10.2 | poste de direction (Lage) et libellés allemands | V2 | `ansicht/lageKopf.js`<br>`ansicht/V2LageKopf.jsx`<br>`ansicht/selbst.js` | `ansicht/ecrans-172-1217.test.jsx` « ② »<br>`ansicht/krise-selbst-1217.test.jsx` « Selbstständigkeit » | 14/14 | 14/14 | partiel | partiel : phrase 69 Std. + Selbstständigkeit 661/104 ; libellés Deckung, Machbarkeit, Bedingungen, Mein Zwilling, Digitaler Zwilling, Kraftstoff, volet « décision sélectionnée », frise d'horizons : absents |
| 10.3 | Digitaler Zwilling, 4 modes (Entreprise, Carte, Scénarios, Organisation) | V2 | `ansicht/V2Vergleich.jsx`<br>`ansicht/V2Krise.jsx`<br>`ansicht/V2StadtSchicht.jsx` | `ansicht/vergleich-1217.test.jsx`<br>`ansicht/krise-selbst-1217.test.jsx` « Krise »<br>`ansicht/stadt-1217.test.jsx` | 36/36 | 36/36 | partiel | partiel : Scénarios (Vergleich, Krise) et couche Carte (Stadt) ; modes Entreprise et Organisation : absents ; une seule entrée Scénarios non prouvée |
| 10.4 | Mein digitaler Zwilling (bureau) | — | — | — | 0/0 | 0/0 | TROU | TROU : aucun écran (6 blocs, 3 actions prioritaires, verbes métier) |
| 10.5 | terrain et téléphone | — | — | — | 0/0 | 0/0 | TROU | TROU : aucun écran (prochaine vacation, hors connexion « en attente d'envoi », sans couleur seule) |
| 10.6 | Zwilling-Steuerung | V2/V2-SELBST | `ansicht/V2Selbst.jsx`<br>`ansicht/selbst/SelbstFaelle.jsx` | `ansicht/krise-selbst-1217.test.jsx` « Selbstständigkeit »<br>`ansicht/selbst-faelle-1217.test.jsx`<br>`ansicht/selbst-faelle-1217-pglite.test.js` | 43/43 | 43/43 | partiel | partiel : règles d'action (Stopp par domaine, GF seule, cas réels) ; Objectifs, Responsables et relais, Contrôle des résultats, comparaison visé / historique / futur / incident : absents |
| 10.7 | états à dessiner et à tester | V2 | `ansicht/Teile.jsx` | `ansicht/ecrans-172-1217.test.jsx` « ② »<br>`ansicht/ecrans-172-1217.test.jsx` « ③ »<br>`ansicht/ecrans-172-1217-chromium.test.js` | 14/14 | 14/14 | partiel | partiel : incomplet (« nicht gemessen ») et AUS testés, 390/1280 clair/sombre ; chargement sans réétiquetage, données concurrentes, échec partiel, mode expert à l'écran : non prouvés ; langues : la maison ne parle qu'allemand (décision du 26.10) |
| 11.1 | responsabilité par résultat par profil | R-B | `szenario/profile.js:ergebnisVerantwortung`<br>`szenario/profile.js:aufgabeStand` | `szenario/profile.test.js` « §11.1 » | 3/3 | 3/3 | couvert |  |
| 11.2 | jumeau des fonctions de bureau | R-B/T-C/R-C | `szenario/profile.js:bueroZwilling`<br>`resilienz/buero.js:bueroAbwesenheit`<br>`ressourcen/buero.js:bueroPruefen` | `szenario/profile.test.js` « §11.2 »<br>`resilienz/buero.test.js` | 10/10 | 10/10 | couvert |  |
| 11.3 | passation et retour | R-B | `szenario/profile.js:passationAnlegen`<br>`szenario/profile.js:rueckkehr` | `szenario/profile.test.js` « §11.3 » | 4/4 | 4/4 | couvert |  |
| 12.1 | événements entre modules | R-C | `propagation/ereignisse.js:EREIGNISSE`<br>`propagation/ereignisse.js:ereignisseAusVerdikten` | `propagation/propagation.test.js` « §12.1 » | 6/6 | 6/6 | couvert |  |
| 12.2 | un dossier par incident | R-C/T-A | `propagation/dossier.js:dossiersBilden`<br>`dossier/vorfall.js:vorfaelleBuendeln` | `propagation/propagation.test.js` « §12.2 »<br>`dossier/segmente.test.js` « R22 · » | 7/7 | 7/7 | couvert |  |
| 12.3 | règles de notification | R-C | `propagation/benachrichtigung.js:signaleBilden` | `propagation/propagation.test.js` « §12.3 » | 7/7 | 7/7 | partiel | partiel : signaux formés, aucun envoi ; raccord à SIGNALE (concept:signale_v2_1216) non fait |
| 13.1–13.6 | horizons, 4 dates, fiabilité, prévisions, prévision juste, semaine illisible | R-A/T-D | `zeit/zeitachse.js:horizontVon`<br>`zeit/zeitachse.js:fakt`<br>`zeit/zeitachse.js:quelleBewerten`<br>`zeit/zeitachse.js:prognose`<br>`zeit/zeitachse.js:prognoseGegenIst`<br>`zeit/zeitachse.js:naechsteWoche`<br>`gedaechtnis/nachspielen.js:wertZumZeitpunkt` | `zeit/zeit.test.js` « §13 »<br>`kern/kern.test.js` « kern · Berlin » | 10/10 | 10/10 | couvert |  |
| 14.1–14.2 | dossier de décision, cycle de vie | T-A | `dossier/entscheidung.js:dossierOeffnen`<br>`dossier/entscheidung.js:uebergang`<br>`dossier/einsatzDossier.js:einsatzDossier` | `dossier/entscheidung.test.js` « Identifiants stables »<br>`dossier/dossier.test.js` « Dossier d » | 12/12 | 12/12 | couvert |  |
| 14.3 | validation juste avant application | T-A | `ausfuehrung/vorpruefung.js:vorAnwendung` | `ausfuehrung/wirkung.test.js` « 14.3 »<br>`ausfuehrung/ausfuehren.test.js` « R15 · »<br>`ausfuehrung/ausfuehren.test.js` « Banc 2 »<br>`ausfuehrung/ausfuehren.test.js` « Banc 3 » | 8/8 | 8/8 | couvert |  |
| 14.4 | reprise d'une opération partielle | T-A | `ausfuehrung/wiederaufnahme.js:verzichten`<br>`ausfuehrung/ausfuehren.js:ausfuehren` | `ausfuehrung/ausfuehren.test.js` « Banc 1 »<br>`ausfuehrung/ausfuehren.test.js` « R20 · » | 2/2 | 2/2 | couvert |  |
| 14.5 | niveau 4 observé | T-D | `autonomie/katalog.js:katalogStand`<br>`gedaechtnis/lesen/register.js:spurLesen` | `autonomie/zulaessigkeit.test.js` « R56 »<br>`gedaechtnis/register-profil.test.js` | 19/19 | 19/19 | couvert |  |
| 14.6 | autorisation par geste | T-D/T-A | `autonomie/zulaessigkeit.js:gesteZulaessig`<br>`ausfuehrung/tore.js:torPruefen` | `autonomie/zulaessigkeit.test.js` « §14.6 »<br>`autonomie/zulaessigkeit.test.js` « R59 »<br>`ausfuehrung/tore.test.js` | 26/26 | 26/26 | couvert |  |
| 14.7 | action ≠ résultat | T-A | `ausfuehrung/wirkung.js:aktionUndErgebnis`<br>`ausfuehrung/wirkung.js:verfolgung` | `ausfuehrung/wirkung.test.js` « 14.7 »<br>`ausfuehrung/wirkung.test.js` « R57 »<br>`ausfuehrung/wirkung.test.js` « R58 » | 6/6 | 6/6 | couvert |  |
| 15.1 | mémoire de résultat (+ alignement des semaines) | T-D | `gedaechtnis/wochen.js:methodenVergleich`<br>`gedaechtnis/beweis.js:hebelBewerten`<br>`gedaechtnis/nachspielen.js:wochenRejeu`<br>`gedaechtnis/profil.js:profilGedaechtnis` | `gedaechtnis/wochen-q6.test.js`<br>`gedaechtnis/beweis.test.js` | 29/29 | 29/29 | couvert |  |
| 15.2 | fiche d'une leçon | T-D | `gedaechtnis/lektion.js:lektionAnlegen` | `gedaechtnis/register-profil.test.js` « §15.2 » | 2/2 | 2/2 | couvert |  |
| 15.3 | Josan-Assistent (logique, lecture) | T-D | `gedaechtnis/assistent.js:antwortRahmen` | `gedaechtnis/register-profil.test.js` « §15.3 » | 6/6 | 6/6 | partiel | partiel : logique seule ; aucun accès dans l'Assistent (AssistentFrage.jsx gelé : voie fichier voisin) |
| 16.1–16.2 | architecture fonctionnelle, où construire | R-A | `kern/index.js`<br>`l0/index.js` | `kern/kern.test.js` « kern · Reinheit »<br>`__tests__/keine-paie.test.js` | 240/240 | 240/240 | partiel | partiel : couche pure en place ; extensions délimitées dans les modules métier (16.2, col. 3) non branchées hors lecteur 16.7 |
| 16.3 | contrats de données | R-A | `zeit/vertraege.js:pruefeFakt`<br>`zeit/vertraege.js:pruefeSlot`<br>`zeit/vertraege.js:operationEinmal` | `zeit/zeit.test.js` « §16.3 » | 2/2 | 2/2 | couvert | formes en mémoire seulement (pas de migration, voulu par 16.3) |
| 16.4 | calcul et performance | T-B/V2-RACCORD | `ziel/suche.js:komponenten`<br>`anschluss/neuberechnen.js` | `ziel/vague2.test.js` « découpage en groupes »<br>`anschluss/anschluss-neuberechnen-1217.test.js` « 16.4 » | 4/4 | 4/4 | partiel | partiel : recalcul seulement si la base change et résultat tardif ignoré (raccord LOT 2) ; progression/interruption d'une comparaison longue et mesure médiane/p95 (300 ms / 5 s) : aucun test |
| 16.5 | droits, confidentialité, audit | R-C | `propagation/sichtbarkeit.js:verdiktFuer`<br>`propagation/sichtbarkeit.js:fuerKanal`<br>`propagation/sichtbarkeit.js:auditEintrag` | `propagation/propagation.test.js` « §16.5 » | 2/2 | 2/2 | couvert |  |
| 16.6 | compatibilité, réversibilité (clé AUS = identique) | tous | `personal/schalter.js:v2PersonalAn`<br>`ressourcen/index.js:v2RessourcenAn`<br>`propagation/index.js:v2PropagationAn`<br>`szenario/schalter.js:v2SzenarioAn` | `personal/lesen.test.js` « R-B · clé »<br>`szenario/schalter.test.js`<br>`ausfuehrung/ausfuehren.test.js` « R33 »<br>`autonomie/zulaessigkeit.test.js` « R33 »<br>`zeit/zeit.test.js` « pureté, paie, AUS » ✗ | 10/11 | 10/11 | TROU (test absent ou rouge) | garde zeit.test:290 périmé depuis les écrans (voir trous) |
| 16.7 | raccordements précis | V2-RACCORD | `anschluss/lesen.js`<br>`anschluss/quellen.js` | `anschluss/anschluss-lesen-1217.test.js` | 19/19 | 19/19 | partiel | partiel : lecteur unique des données réelles (clé concept:v2_echte_daten_1217 AUS) ; convergence des consommateurs (Deckung, Machbarkeit, Ziele, vue personnelle, assistant, Abläufe, statistique) : non faite |
| 16.8 | recalculer / nouvel accord | R-A/T-A/V2-RACCORD | `zeit/vertraege.js:neuBewerten`<br>`ausfuehrung/vorpruefung.js:vorAnwendung`<br>`anschluss/neuberechnen.js` | `zeit/zeit.test.js` « §16.8 »<br>`ausfuehrung/wirkung.test.js` « 14.3 »<br>`anschluss/anschluss-neuberechnen-1217.test.js` « 16.8 » | 20/20 | 20/20 | couvert |  |
| 17.1–17.2 | ordre, première tranche (deux chantiers, un agent) | V2 | `personal/fragen.js:koennenTeilen`<br>`ansicht/tranche172.js` | `personal/fragen.test.js` « R-B · ch. 17.2 »<br>`ansicht/ecrans-172-1217.test.jsx`<br>`ansicht/ecrans-172-1217-chromium.test.js` | 33/33 | 33/33 | couvert | tranche à l'écran sous 3 clés AUS ; pas encore en prod |
| 17.3–17.4 | déploiement aux équipes, pilote | REPRISE | — | — | 0/0 | 0/0 | TROU | TROU : rien (poses + clés par profil, lecture parallèle, critères de pilote) |
| 18.1–18.4 | recette (60 cas) | R-C + V2-RECETTE | `recette/katalog.js:FAELLE` | `recette/recette.test.js`<br>`recette/rejeu-1218.test.js` | 55/55 | 55/55 | couvert | voir tableau des cas R01–R60 |
| 18.5 | preuves par livraison | R-C | `recette/katalog.js:lieferNachweis` | `recette/recette.test.js` « §18.5 » | 2/2 | 2/2 | couvert |  |
| 18.6 | mesurer l'intérêt pour Josan | T-D | `gedaechtnis/nutzen.js:nutzenMessen` | `gedaechtnis/register-profil.test.js` « §18.6 » | 2/2 | 2/2 | couvert |  |
| 19.1–19.3 | arbitrages, glossaire, lancement | R-A | `zeit/glossar.js:GLOSSAR`<br>`zeit/glossar.js:ARBITRAGE` | `zeit/zeit.test.js` « §19 » | 3/3 | 3/3 | couvert | 19.1 : décisions encore ouvertes pour la Chefin (REPRISE §7) |
| 20.x | références vérifiables | tous | `../../../docs/v2-1216/ADAPTATION.md` | `zeit/zeit.test.js` « §20 » | 1/1 | 1/1 | couvert |  |

## Recette §18 (R01–R60, E1–E6, H1–H2)

- Sur pose-1217-k, le catalogue `recette/katalog.js` calcule : 41 cas « belegt », 26 « moteur livré — à rejouer », 1 « en attente R-D » (R34).
- Des 26, la plupart avaient déjà un test dans le dépôt, mais le champ `test` n'était pas renseigné. Exemples : R03/R04 (motor.test), R11–R21 (dossier, ausfuehrung, ziel), R56–R60. Il n'y avait aucun test pour R25, R28, R35, R53 et H1 (comme cas rejoué), ni pour R36 côté T-B.
- Sur v2-recette-1217 c9867e4f69 : les 68 cas sont « belegt ». `rejeu-1218.test.js` rejoue H1, R23, R25, R27, R28, R35, R36, R50, R53, et `r34-maquette-browser.test.js` couvre R34. Ces tests sont verts en UTC et à Berlin (210/210).
- Réserve : R34 est prouvé sur la **maquette**, pas sur les écrans réels. Il faut le rejouer sur `ansicht/*` une fois les écrans complets (lot V2-ÉCRANS-2).

## TROUS — liste exacte et lot proposé (aucun codé par C)

| # | Section | Ce qui manque | Lot proposé (propriétaire) |
|---|---|---|---|
| T1 | 16.6 (garde AUS) | `zeit.test.js:290` rouge sur pose-1217-k (garde périmé, voir plus haut) | **Correctif immédiat, avant la pose k** : fenêtre V2-écrans. Le garde suit les imports relatifs, ignore les `__tests__` et n'admet que la liste des hôtes (Leitstand.jsx, ReglerSeite.jsx, f5bAppHosts.js, PlanspielTor.jsx), chacun prouvé AUS = rien rendu. Ne pas affaiblir le test. |
| T2 | 10.4 | *Mein digitaler Zwilling* pour le bureau : 6 blocs (Meine Aufgaben heute, Heute in Vertretung, Im Blick behalten, Keine eigene Aufgabe offen, Noch nicht vollständig geprüft, Gain incertain), 3 actions prioritaires, verbes métier, conservation du cas d'origine | **V2-MZ** (nouvelle fenêtre). Moteurs déjà là : `gedaechtnis/profil.js profilGedaechtnis`, `propagation/benachrichtigung.js meinZwillingStand`, `szenario/profile.js bueroZwilling`. MeinZwilling.jsx est épinglé (268) : voie C22, fichier voisin. |
| T3 | 10.5 | Terrain et téléphone : prochaine vacation, départ, transport, à apporter, contact, changements depuis la dernière confirmation, hors connexion « en attente d'envoi », relecture de version, rien en couleur seule, ni coûts ni absences des collègues | **V2-TERRAIN** (nouvelle fenêtre), app MA, sous clé AUS |
| T4 | 17.3–17.4 | Déploiement par équipe (clés par profil), pilote en lecture parallèle (comparaison V1/V2 sur la même population, critères de sortie) | **Coordination** (poses + clés), avec un banc de comparaison V1/V2 à écrire par V2-RACCORD |
| P1 | 10.1 | Lien Wochenplan → dossier avec date/chantier/vacation, retour aux filtres et à la position ; lien périmé → version courante + résumé des changements | **V2-ÉCRANS-2** |
| P2 | 10.2 | Libellés Deckung (53 Personentage), Machbarkeit (6 offene Stellen), Bedingungen (107 Std.), Digitaler Zwilling (43 von 176), Kraftstoff (Gesamtkosten offen) ; volet « décision sélectionnée » ; frise des horizons (Historique … 90 j) | **V2-ÉCRANS-2** (moteurs : zeit/lage, zeit/zahlen, zeit/zeitachse ; R53 prouvé sur v2-recette) |
| P3 | 10.3 | Modes **Entreprise** (services des prochaines heures, points uniques de rupture, options qui expirent, changements depuis la dernière lecture) et **Organisation** ; entrée « Scénarios » unique | **V2-ÉCRANS-2** (moteurs : resilienz einzelpunkte / letzterMoment) |
| P4 | 10.6 | *Zwilling-Steuerung* : 4 choix (Objectifs, Responsables et relais, Règles d'action, Contrôle des résultats) ; règle actuelle / modifiée / rejeu ; visé / historique / futur / incident côte à côte. Seules les règles d'action existent (Selbst + Fälle). | **V2-ÉCRANS-2** (+ P pour le pupitre, sans doublon de réglages) |
| P5 | 10.7 | Écrans : chargement sans réétiqueter la période précédente (moteur R28 prouvé), données concurrentes, échec partiel avec responsable de reprise (moteur 14.4 prouvé), mode expert | **V2-ÉCRANS-2**. Les langues hors allemand sont exclues par la règle de la maison (26.10) : à noter dans ADAPTATION, pas un trou de code. |
| P6 | 12.3 | Les signaux sont formés (`signaleBilden`) mais jamais envoyés : raccord à SIGNALE (`concept:signale_v2_1216`) absent | **V2-RACCORD LOT 4** |
| P7 | 15.3 | Logique de l'Assistent seule ; aucun accès depuis l'Assistent | **V2-RACCORD LOT 4** (AssistentFrage.jsx gelé : fichier voisin, sous clé AUS) |
| P8 | 16.1–16.2, 16.7 | Le lecteur unique existe (clé `concept:v2_echte_daten_1217` AUS). Les consommateurs ne convergent pas encore : Deckung, Machbarkeit, Ziele, vue personnelle, Abläufe, statistique lisent encore leurs propres calculs. | **V2-RACCORD LOT 5** (un flux du tableau 16.7 par sous-lot, comparaison V1/V2 en parallèle) |
| P9 | 16.4 | Progression et interruption d'une comparaison longue à l'écran ; mesure médiane / p95 sur jeu représentatif (cibles 300 ms / 5 s non mesurées ; `scripts/v2-ziel/perf.mjs` sans test) | **V2-RACCORD LOT 6** (banc de mesure, consigné, sans seuil inventé) |
| P10 | 1.1–1.4 | Promesse « usage quotidien » (1.3) : dépend de T2, T3, P1–P5 | suit les lots écrans |
| H | 4.1–4.2 | Documentaire (état des revues du 14–15.12) | aucun lot |

## À faire pour que les lignes « couvert » le restent

1. La pose k doit contenir v2-raccord LOT 3 (registre 4.4), v2-ecrans fb1accde31 (Stadt), v2-recette et v2-selbst. Aujourd'hui pose-1217-k 539d7a079a n'a ni le registre, ni la Stadt, ni la recette complète, ni Selbst-Fälle. Ici, leur couverture est prouvée sur leurs branches, pas sur la pose.
2. Corriger T1 avant tout. Sans ce correctif, la pose k a un rouge.
3. Ensuite, `scripts/v2-registre/registre.mjs` peut remplir ses colonnes « Tests » et « C26 » à partir de ce document (aujourd'hui « nicht gelesen »).
