# AUDIT PROFOND du concept V2 — §18 (recette, indicateurs) et §20 (références)

Fenêtre **C2-AUDIT-18-20** (compte 2, lot F34), 18.12.2026 ~22:30 UTC. Branche `reprise/c2-audit-18-20-1219`, depuis `origin/reprise/pose-1217-l` @ `d454b85b13` (= `reprise/v2-recette-l-1218`, en prod depuis 21:59 UTC).
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, lignes 1352–1473 (§18) et 1531–1700 (§20).

## Méthode (§0bis : rien refait, rien retesté)
- §18.1–18.4 : chaque cas R01–R60 relu contre `docs/v2-1216/RECETTE.md` de V2-RECETTE (68/68 vert, UTC + Berlin, 1692/1692 tests, révision `6a43136fc0`). Aucun banc de la recette relancé.
  - Texte : les 60 définitions de RECETTE.md comparées mot à mot au concept (script de lecture) → **60/60 identiques**.
  - Fond : pour chaque cas, le test qui le prouve (fichier:ligne ci-dessous) relu ; les chiffres du concept cherchés dans les `expect` (R06 20/1/19, R12 320/465/545/145, R13 720/865, R19 15/480, R51 69 Std./75,4 %, R53 24 %/133, R55 −4/−10/−18, R56 765/661/104, R60 480/10/15/320/410/160/70…).
- §18.5 : table des livraisons de RECETTE.md comparée au concept, et contenu d'un compte rendu.
- §18.6 : livrable C2-NUTZEN (`reprise/c2-nutzen-1219` @ `ef229142d8`, `v2/messen`) + `src/modules/v2/gedaechtnis/nutzen.js` relus.
- §20 : livrable C2-REFERENZEN (`reprise/c2-referenzen-1219` @ `b694b144bd`, `docs/v2-1216/architektur/REFERENZEN-20.md`, 113/114) **non refait** ; seul le cas S01 a été vérifié en plus (une lecture git).
- Classement : OUBLI (rien n'existe), ERREUR (le code fait autre chose), MANQUE (partiel), LANGUE (texte non allemand dans l'UI).

## Synthèse

| Classe | Nombre | Corrigés ici | Signalés (zone V2-RECETTE ou compte 1) |
|---|---|---|---|
| OUBLI | 1 | 1 (§18.6 contexte du bilan) | — |
| ERREUR | 0 | — | — |
| MANQUE | 6 | 1 (R07 total simulé) | 5 (§18.5 compte rendu ; réserves R25, R30, R33, R35) |
| LANGUE | 0 | — | — |

Corrections : clé **`concept:v2_audit_18_20_1219`** (AUS, fiche `docs/schalter/concept-v2-audit-18-20-1219.md`, Empfehlung: an), module neuf `src/modules/v2/audit1820/` (aucun moteur aktiviert modifié), banc `src/modules/v2/audit1820/__tests__/audit-18-20.test.js` (7 tests, UTC + Berlin verts). Aucune migration.

## Écarts

| # | Exigence du concept | Preuve (fichier:ligne) | Verdict | Suite |
|---|---|---|---|---|
| E-1 | §18.1 **R07** : « Total simulé de 4 500 € si toute la période est calculée. Sinon limite visible, aucun prix présenté comme complet. » | Nuits : `src/modules/v2/ressourcen/betten.js:147` (90 nuits, banc `recette/__tests__/recette.test.js:67`). Total : **fehlt** — aucun `4500` ni calcul nuits × prix dans `src/modules/v2` ; le banc R07 vérifie seulement « pas de prix inventé ». Somme partielle générique : `resilienz/kosten.js:25` (non reliée aux nuits). | **MANQUE** | **Corrigé** : `src/modules/v2/audit1820/naechtePreis.js:21` (90 × 50 € = 4 500 € ; 62/90 → « Summe unvollständig, kein Gesamtpreis » ; sans prix → « nicht gemessen »). Banc : `audit-18-20.test.js:14-32` (titres « R07 · … » : le banc de la recette les comptera tout seul après fusion). |
| E-2 | §18.6 : « L'évolution d'un volume commercial, du périmètre des projets ou de la qualité des données doit apparaître dans le bilan. » | `gedaechtnis/nutzen.js:32-59` (référence, 10 indicateurs) ; `messen/indikatoren.js:189` (C2-NUTZEN : population comparée). Volume / projets / qualité des données : **fehlt**. | **OUBLI** | **Corrigé** : `src/modules/v2/audit1820/bilanzKontext.js:25` (trois lignes toujours montrées, séparées ; non lu → « nicht gemessen »). Banc : `audit-18-20.test.js:34-54`. |
| E-3 | §18.5 : « Chaque compte rendu précise la révision, le profil anonymisé, les clés actives, **la date simulée**, le fuseau, le jeu de données, l'attendu, **l'obtenu** et les réserves. Les tests de droits, de paie et d'isolation des scénarios accompagnent chaque lot. » | `docs/v2-1216/RECETTE.md:7-9` (révision, profil, clés, fuseaux, données inventées) ; colonnes attendu / réserves. Date simulée : **fehlt**. Obtenu : seulement « vert » + nombre de tests, pas la valeur obtenue. Tests de droits / paie / isolation par livraison : non rattachés dans la table §18.5 (`RECETTE.md`, « Preuves par livraison »). | **MANQUE** | **Signalé** (zone V2-RECETTE : `src/modules/v2/recette/werkzeug/recette-bericht.mjs`). |
| E-4 | §18.2 **R25** : facture sur plusieurs vacations puis avoir. | Moteur `gedaechtnis/wirtschaft.js`, banc `recette/__tests__/rejeu-1218.test.js:55` ; réserve RECETTE.md : aucune lecture des factures réelles branchée. | **MANQUE** | **Signalé** (compte 1 : lecteur réel des factures). |
| E-5 | §18.3 **R30** : délégation expirée, contrôle des droits au prochain accès. | `recette/__tests__/r30-relais-1218.test.js` (5) ; réserve : droits serveur (RLS) d'une Vertretung non rejoués. | **MANQUE** | **Signalé** (compte 1 : banc PGlite RLS Vertretung). |
| E-6 | §18.3 **R33** : désactiver la V2, clés de domaine indisponibles en environnement de recette. | `recette/__tests__/r33-recette-pglite.test.js` (5) ; réserve : seuls verw et komm rejoués, plan/terrain/ln/geld/res non. | **MANQUE** | **Signalé** (zone V2-RECETTE). |
| E-7 | §18.3 **R35** et §20.7 « traitements qui fonctionnent sans navigateur ouvert » : échéance tous navigateurs fermés. | `recette/__tests__/rejeu-1218.test.js:116`, `zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js` ; réserve : contrôles serveur sans navigateur non rejoués. | **MANQUE** | **Signalé** (compte 1 : essai sur staging, `scripts/v2-recette-staging/navigateurs-fermes.sql` existe). |

Remarques sans écart :
- Le banc `src/modules/v2/ansicht/selbst/__tests__/selbst-faelle-1217-pglite.test.js` cite R56 seulement en commentaire : il n'est pas compté par la recette (règle « identifiant dans le titre »). R56 reste prouvé par 4 autres fichiers. Aucun changement.
- R34 : seule langue active de l'app = allemand (`i18n.js`, réserve de la recette) ; « langues actives » est donc couvert.

## §18.1–18.4 · les 60 cas, un par un

Moteur = module déclaré dans `src/modules/v2/recette/katalog.js`. Preuve = test dont le titre porte l'identifiant (chemins relatifs à `src/modules/v2/`, 3 premiers fichiers au plus).

| ID | Attendu du concept | Moteur | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|---|
| R01 | Une seule ressource affectable, un poste non couvert et deux possibilités d’arbitrage. | `v2/personal` | l0/__tests__/sechs-versuche.test.js:57<br>personal/__tests__/motor.test.js:9<br>personal/__tests__/motor.test.js:10 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R02 | Même minimum de postes non couverts. À égalité, la règle de départage est stable et expliquée. | `v2/personal` | ziel/__tests__/ziel.test.js:238<br>ressourcen/__tests__/r-c-ressourcen.test.js:144<br>resilienz/__tests__/stoerung09.test.js:27 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R03 | Une seule affectation simultanée admissible. La capacité en jours reste une indication séparée. | `v2/personal` | personal/__tests__/motor.test.js:9<br>personal/__tests__/motor.test.js:42 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R04 | Même application de la règle de repos que pour des intervalles équivalents en milieu de semaine. | `v2/personal` | personal/__tests__/fragen.test.js:30<br>personal/__tests__/motor.test.js:145<br>recette/__tests__/rejeu-1218.test.js:22 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R05 | Instants, durée et affichage local cohérents, y compris pour l’heure répétée. | `v2/kern` | kern/__tests__/kern.test.js:52<br>kern/__tests__/kern.test.js:57<br>resilienz/__tests__/ruptur.test.js:120 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R06 | 20 nuitées nécessaires, une couverte et 19 à traiter si aucune autre réservation n’existe. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:152<br>ressourcen/__tests__/r-c-ressourcen.test.js:166<br>l0/__tests__/sechs-versuche.test.js:126 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R07 | Total simulé de 4 500 € si toute la période est calculée. Sinon limite visible, aucun prix présenté comme complet. | `v2/ressourcen` | recette/__tests__/recette.test.js:67 | **MANQUE** — 90 nuits calculées, mais aucun total simulé (4 500 €) nulle part → corrigé : `src/modules/v2/audit1820/naechtePreis.js:21` + banc `audit1820/__tests__/audit-18-20.test.js:14` |
| R08 | Usage simultané refusé. Retour, transfert et contrôles pris en compte avant réemploi. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:55<br>resilienz/__tests__/stoerung09.test.js:186 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R09 | Tous les passagers concernés sont retrouvés et la nouvelle composition doit être confirmée. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:68<br>resilienz/__tests__/stoerung09.test.js:200 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R10 | 16 h exposées, gain de chaque action isolée nul, gain conjoint de 16 h si tout le reste est satisfait. | `v2/l0` | ziel/__tests__/ziel.test.js:209<br>ziel/__tests__/ziel.test.js:216<br>dossier/__tests__/segmente.test.js:75 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R11 | Identités et preuves séparées. Toute association ambiguë est signalée. | `v2/dossier` | dossier/__tests__/dossier.test.js:82<br>dossier/__tests__/lesen.test.js:57<br>dossier/__tests__/lesen.test.js:83 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R12 | Totaux de 320 €, 465 € et 545 €. Les 145 € marginaux de P1 sont distincts du total de 465 €. | `v2/ziel` | ziel/__tests__/ziel.test.js:14<br>resilienz/__tests__/stoerung09.test.js:12 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R13 | Renforts à 720 € pour A+B, option A+B+C à 865 € sous les conditions du cas. | `v2/ziel` | ziel/__tests__/ziel.test.js:91<br>ziel/__tests__/ziel.test.js:112<br>resilienz/__tests__/stoerung09.test.js:73 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R14 | Variante conditionnelle. Statut prêt refusé jusqu’à preuve suffisante. | `v2/personal` | ziel/__tests__/ziel.test.js:164<br>dossier/__tests__/dossier.test.js:123 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R15 | Invalidation des actions dépendantes et conservation de A+B. Aucune réservation fondée sur l’ancienne version. | `v2/dossier` | ziel/__tests__/ziel.test.js:91<br>ziel/__tests__/ziel.test.js:106<br>ausfuehrung/__tests__/ausfuehren.test.js:103 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R16 | Une seule réservation métier valide, un conflit expliqué et une proposition recalculée. | `v2/dossier` | ausfuehrung/__tests__/ausfuehren.test.js:47<br>recette/__tests__/r7-staging-szenarien-pglite.test.js:42<br>recette/__tests__/r7-staging-szenarien-pglite.test.js:55 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R17 | Dossier partiel, véhicule conservé, solution de reprise et aucune double location. | `v2/dossier` | dossier/__tests__/entscheidung.test.js:118<br>ausfuehrung/__tests__/ausfuehren.test.js:16<br>resilienz/__tests__/stoerung09.test.js:169 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R18 | Relire l’état et réutiliser l’identité de demande. Aucun second effet pour le même geste. | `v2/dossier` | dossier/__tests__/entscheidung.test.js:95<br>ausfuehrung/__tests__/ausfuehren.test.js:76<br>recette/__tests__/r7-staging-szenarien-pglite.test.js:42 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R19 | Surcoût de 15 €, nouveau total de 480 €, vérification du mandat et nouvel accord s’il est dépassé. | `v2/ziel` | ziel/__tests__/ziel.test.js:91<br>ziel/__tests__/ziel.test.js:129<br>dossier/__tests__/entscheidung.test.js:58 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R20 | Même décision partagée, statut réel relu, aucun crédit donné à un simple clic. | `v2/gedaechtnis` | ausfuehrung/__tests__/ausfuehren.test.js:143<br>recette/__tests__/r7-staging-szenarien-pglite.test.js:42 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R21 | L’écart diminue. L’action proposée reste sans preuve d’exécution et sans gain causal attribué. | `v2/gedaechtnis` | ausfuehrung/__tests__/wirkung.test.js:11<br>gedaechtnis/__tests__/beweis.test.js:50 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R22 | Un dossier commun, un seul geste par résultat attendu, notifications dédupliquées. | `v2/propagation` | dossier/__tests__/segmente.test.js:110 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R23 | « À vérifier » ou « hors période de validité ». Une résolution exige une preuve métier. | `v2/l0` | recette/__tests__/rejeu-1218.test.js:39 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R24 | L’état historique demeure visible avec la connaissance d’alors. La correction est présentée séparément et rapprochée du bilan. | `v2/gedaechtnis` | gedaechtnis/__tests__/beweis.test.js:164<br>gedaechtnis/__tests__/beweis.test.js:187 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R25 | Justification des imputations, traitement de l’avoir et absence de double encaissement. | `v2/gedaechtnis` | recette/__tests__/rejeu-1218.test.js:55 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R26 | État personnel précis. Aucun message global laissant croire que tout est terminé. | `v2/propagation` | recette/__tests__/recette.test.js:106 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R27 | Afficher les confirmations, qualifier la source manquante et ne pas annoncer une perte certaine. | `v2/l0` | recette/__tests__/rejeu-1218.test.js:84 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R28 | Aucun résultat tardif de l’ancienne période affiché sous la nouvelle date. | `v2/zeit` | recette/__tests__/rejeu-1218.test.js:95<br>recette/__tests__/terrain-recette-1218-chromium.test.js:219<br>recette/__tests__/terrain-recette-1218-chromium.test.js:275 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R29 | Distribution, charge, droits, tâches sans relais et échéances présentés séparément. | `v2/personal` | resilienz/__tests__/buero.test.js:37<br>resilienz/__tests__/buero.test.js:48<br>resilienz/__tests__/buero.test.js:67 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R30 | Au prochain accès ou geste, contrôle des droits et retrait des données non autorisées. | `v2/propagation` | recette/__tests__/r30-relais-1218.test.js:30<br>recette/__tests__/r30-relais-1218.test.js:31<br>recette/__tests__/r30-relais-1218.test.js:41 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R31 | Seule la conséquence autorisée est fournie. Le motif reste privé. | `v2/propagation` | recette/__tests__/recette.test.js:123 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R32 | Détail masqué ou agrégé. Aucun montant de paie reconstituable par différence. | `v2/propagation` | recette/__tests__/recette.test.js:130 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R33 | Parcours historique préservé. Aucun nouveau geste automatique non autorisé. Opérations déjà parties encore vérifiables. | `v2` | ausfuehrung/__tests__/ausfuehren.test.js:122<br>autonomie/__tests__/zulaessigkeit.test.js:158<br>recette/__tests__/r33-recette-pglite.test.js:64 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R34 | Montants et unités lisibles, accès aux commandes, retour au contexte, aucun statut porté seulement par la couleur. | `v2/ansicht` | recette/__tests__/r34-ecrans-chromium.test.js:138<br>recette/__tests__/r34-ecrans-chromium.test.js:141<br>recette/__tests__/r34-ecrans-chromium.test.js:178 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R35 | Les contrôles annoncés comme permanents continuent, ou leur indisponibilité est signalée. Aucun doublon à la reconnexion. | `zwillingZustand/echtzeit.js` | recette/__tests__/rejeu-1218.test.js:116<br>recette/__tests__/r7-staging-szenarien-pglite.test.js:111 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R36 | Meilleure variante déjà vérifiée clairement qualifiée, ou absence de solution trouvée sans fausse preuve d’impossibilité. | `v2/ziel` | recette/__tests__/rejeu-1218.test.js:136 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R37 | Une seule affectation possible, un poste manquant, même si les totaux par fonction couvrent chacun leur besoin. | `v2/personal` | l0/__tests__/sechs-versuche.test.js:57<br>l0/__tests__/sechs-versuche.test.js:73<br>personal/__tests__/motor.test.js:9 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R38 | Y sur A et X sur B. Les deux postes sont pourvus sans renfort. | `v2/personal` | l0/__tests__/sechs-versuche.test.js:78<br>personal/__tests__/motor.test.js:23 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R39 | Deux postes manquants dans les deux présentations. Le nombre de blocs en défaut est indiqué séparément. | `v2/personal` | l0/__tests__/sechs-versuche.test.js:57<br>l0/__tests__/sechs-versuche.test.js:87<br>personal/__tests__/motor.test.js:9 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R40 | Deux jours-personnes théoriques, aucune équipe complète sur une même date, 0 h de service prêt sur 16 h. | `v2/personal` | ziel/__tests__/ziel.test.js:187<br>ziel/__tests__/ziel.test.js:191<br>l0/__tests__/sechs-versuche.test.js:101 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R41 | Lundi est possible avant restriction. Le mardi reste sans solution complète. Aucun changement dans le planning de production. | `v2/personal` | ziel/__tests__/ziel.test.js:187<br>ziel/__tests__/ziel.test.js:197<br>l0/__tests__/sechs-versuche.test.js:101 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R42 | 1 nuit couverte sur 5 dans le premier cas. Aucune contribution du séjour antérieur. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:152<br>ressourcen/__tests__/r-c-ressourcen.test.js:155<br>ressourcen/__tests__/r-c-ressourcen.test.js:161 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R43 | Aucun lit attribué deux fois. L’annulation est exclue. Capacité disponible et affectation prouvée sont distinguées. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:152<br>ressourcen/__tests__/r-c-ressourcen.test.js:182<br>dossier/__tests__/lesen.test.js:57 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R44 | Toujours 8 h distinctes. Respectivement 2 et 1 causes. Dans le premier cas, en lever une ne libère aucune heure. | `v2/l0` | dossier/__tests__/segmente.test.js:46<br>dossier/__tests__/segmente.test.js:56<br>l0/__tests__/sechs-versuche.test.js:158 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R45 | 8 h menacées initialement. Deux heures rétablies si fractionnable, aucune heure de service prêt si indivisible. | `v2/l0` | dossier/__tests__/segmente.test.js:64<br>l0/__tests__/sechs-versuche.test.js:158<br>l0/__tests__/sechs-versuche.test.js:177 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R46 | Les 4 paires S2–S5 donnent −1 dans les deux ordres. Aucun signal positif ni adaptation automatique. | `v2/l0` | l0/__tests__/sechs-versuche.test.js:190<br>l0/__tests__/sechs-versuche.test.js:205<br>gedaechtnis/__tests__/wochen-q6.test.js:79 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R47 | Zéro conservé, absence exclue après rapprochement, année respectée. Les séries trop courtes ou constantes demeurent non interprétables. | `v2/l0` | l0/__tests__/sechs-versuche.test.js:190<br>l0/__tests__/sechs-versuche.test.js:212<br>gedaechtnis/__tests__/wochen-q6.test.js:94 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R48 | Deux demandes donnent un manque de 2. Une retransmission technique donne un besoin de 2 et aucun manque. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:206<br>ressourcen/__tests__/r-c-ressourcen.test.js:208<br>ressourcen/__tests__/r-c-ressourcen.test.js:215 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R49 | Réutilisation admise seulement si les unités sont en état et livrables à temps. | `v2/ressourcen` | ressourcen/__tests__/r-c-ressourcen.test.js:206<br>ressourcen/__tests__/r-c-ressourcen.test.js:245 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R50 | Sous correctif, admissibilité liée à la preuve, exclusion justifiée ou incertitude explicite. Les différences historiques sont tracées. Aucun candidat incertain ne rend un dossier prêt. | `v2/personal` | recette/__tests__/rejeu-1218.test.js:178 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R51 | 69 h à examiner, 75,4 % de confirmation. Annulations retrouvables. Aucune perte définitive induite. | `v2/l0` | ansicht/lage/__tests__/lage-voll-1218.test.jsx:117<br>ansicht/lage/__tests__/lage-voll-1218.test.jsx:118<br>zeit/__tests__/zeit.test.js:32 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R52 | Dates, base et dernier maillon visibles. Les deux pourcentages initiaux restent expliqués. Le recalcul repose sur les mêmes vacations. | `v2/l0` | ansicht/lage/__tests__/lage-voll-1218.test.jsx:117<br>ansicht/lage/__tests__/lage-voll-1218.test.jsx:126<br>l0/__tests__/messung.test.js:53 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R53 | 24 % arrondis et 133 journées ouvertes. Distinguer celles déjà dues. La file commune reste indépendante de la conclusion personnelle. | `v2/l0` | ansicht/libellen/__tests__/libellen-1218.test.jsx:30<br>ansicht/libellen/__tests__/libellen-1218.test.jsx:110<br>recette/__tests__/rejeu-1218.test.js:192 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R54 | Le total initial reste inconnu. Ensuite le sous-total connu, les zéros réels et les montants manquants sont identifiables. | `v2/l0` | ansicht/libellen/__tests__/libellen-1218.test.jsx:37<br>ansicht/libellen/__tests__/libellen-1218.test.jsx:115<br>ansicht/libellen/__tests__/libellen-1218.test.jsx:150 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R55 | Aucun zéro fictif. Les écarts de −4, −10 et −18 h sont étiquetés selon la cible et ne sont jamais additionnés. | `v2/l0` | ansicht/lage/__tests__/lage-voll-1218.test.jsx:117<br>ansicht/lage/__tests__/lage-voll-1218.test.jsx:132<br>zeit/__tests__/zeit.test.js:201 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R56 | 765 entrées de catalogue, zéro exécution initiale. Deux relances attestées, un dossier, zéro clôture. | `v2/autonomie` | dossier/__tests__/entscheidung.test.js:108<br>ausfuehrung/__tests__/wirkung.test.js:25<br>autonomie/__tests__/zulaessigkeit.test.js:138 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R57 | Statut « accepté · à inscrire », conflit relu et nouvelle vérification. La clôture attend l’écriture confirmée. | `v2/dossier` | ausfuehrung/__tests__/wirkung.test.js:49 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R58 | Dernière analyse et déclencheur indiqués. Recalcul après changement malgré le même site et la même date. Aucune confirmation déduite de la proposition. | `v2/autonomie` | ausfuehrung/__tests__/wirkung.test.js:57 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R59 | Aucune transmission automatique des justificatifs carburant. Paie humaine. Le niveau 5 indisponible ne peut être forcé par la variante. | `v2/autonomie` | ausfuehrung/__tests__/tore.test.js:72<br>autonomie/__tests__/zulaessigkeit.test.js:101 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |
| R60 | P1 à 480 €, dépassement 10 €, hausse 15 €. Repli à 320 € ou 410 €. Surcoût de poursuite de 160 € ou 70 €. Nouvelle validation et aucune double location. | `v2/ziel` | ziel/__tests__/ziel.test.js:91<br>ziel/__tests__/ziel.test.js:150<br>dossier/__tests__/entscheidung.test.js:58 | vorhanden — vert UTC+Berlin (RECETTE.md @6a43136fc0) |

## §18.5 · preuves par livraison

| Livraison | Cas du concept | RECETTE.md | Verdict |
|---|---|---|---|
| L0 | R01, R04, R06, R07, R10, R26–R27, R44–R47, R50–R55 | 17/17 identiques, verts | vorhanden |
| L1+L2 | R01–R14, R16, R37–R45, R48–R50 | 27/27 identiques, verts | vorhanden |
| L3 | R20, R26–R30, R34, R51–R55 | 12/12 identiques, verts | vorhanden |
| L4+L5 | R10–R15, R19, R36, R40–R43, R60 | 13/13 identiques, verts | vorhanden |
| L6 | R20–R25, R31–R32, R46–R47, R54–R56 | 13/13 identiques, verts | vorhanden |
| L7 | R15–R23, R29–R35, R56–R60 | 21/21 identiques, verts | vorhanden |
| Contenu du compte rendu | révision, profil, clés, date simulée, fuseau, jeu, attendu, obtenu, réserves | date simulée et obtenu absents | MANQUE (E-3), signalé |

## §18.6 · mesurer l'intérêt pour Josan

| Exigence | Preuve | Verdict |
|---|---|---|
| Période de référence, populations comparables | `src/modules/v2/gedaechtnis/nutzen.js:33,59` ; `messen/indikatoren.js:189-192` (C2-NUTZEN, « nicht vergleichbar » si population différente) | vorhanden |
| Évolution volume / périmètre des projets / qualité des données dans le bilan | `src/modules/v2/audit1820/bilanzKontext.js:25` (ajouté ici) | OUBLI → corrigé (E-2) |
| 10 indicateurs (faux « prêts » … facilité de décision) | `gedaechtnis/nutzen.js:16-25` (10 lignes) ; calculs `messen/indikatoren.js:45,64,100,126,148,169` (C2-NUTZEN) | vorhanden (non retesté) |
| Conditions de sortie (5) | `messen/ausgang.js:10-23` (C2-NUTZEN) | vorhanden (non retesté) |
| « Les objectifs chiffrés seront fixés après la première mesure fiable » | fiche `concept-v2-messen-1219.md` : Soll = période de référence d'office | vorhanden |

## §20 · références vérifiables

**Déjà là (non refait)** : C2-REFERENZEN, `reprise/c2-referenzen-1219` @ `b694b144bd` — `docs/v2-1216/architektur/REFERENZEN-20.md` (généré par `scripts/referenzen-20/referenzen.mjs`), banc `src/modules/v2/referenzen/__tests__/referenzen20.test.js` (9 tests) : 114 références de 20.1 à 20.6, 113 présentes, 1 « verschwunden » (S01). §20.7 (limites) est cité en tête du fichier généré.

Vérification ajoutée pour S01 seulement (lecture git, aucun banc) : la révision figée `cbc2c5caef` existe toujours sur `origin/m3/zwilling-konzept-1213`, et `docs/ZWILLING-1213/KONZEPT-ZWILLING-1213.md` y est lisible. Le lien S01 du concept (révision figée, §20 en-tête) **fonctionne** ; le fichier n'est simplement pas dans la ligne de prod, ce que REFERENZEN-20.md dit déjà (« nie in diese Linie fusioniert »). **Aucun écart.**

§20.7 « À confirmer sur la livraison retenue » (révision servie, clés par compte, migrations appliquées, traitements sans navigateur ouvert, droits des profils, volumes et temps de calcul) : c'est la vérification de prod du compte 1 ; le point « sans navigateur ouvert » est l'écart E-7.

## BESOIN COMPTE 1
1. Fusionner `reprise/c2-audit-18-20-1219` ; après fusion, régénérer RECETTE.md (`recette-lauf.sh` + `recette-bericht.mjs`, zone V2-RECETTE) : les trois tests « R07 · … » de `audit1820` seront comptés pour R07.
2. V2-RECETTE (`recette-bericht.mjs`) : ajouter la **date simulée** et la **valeur obtenue** par cas, et rattacher les tests de droits / paie / isolation à chaque livraison du §18.5 (E-3).
3. Lecteurs réels (zone `src/modules/v2/anschluss/**`) : prix par nuit de l'Unterkunft → `naechteKosten({ preisJeNacht })` ; Auftragsvolumen (Std. commandées), nombre de projets, part de Stammdaten complètes (C2-STAMMQUALITAET) → `bilanzKontext({ referenz, aktuell })`.
4. Réserves à lever sur staging : R25 (factures réelles), R30 (RLS Vertretung), R33 (domaines plan/terrain/ln/geld/res), R35 (échéance tous navigateurs fermés).
5. Allumer `concept:v2_audit_18_20_1219` après la pose (Empfehlung: an).
