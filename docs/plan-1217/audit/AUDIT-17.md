# AUDIT PROFOND — concept V2 §17 (lots de réalisation, première tranche, déploiement, pilote) · B · 18.12.2026

Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` de `origin/reprise/pose-1217-l`. Les lignes citées sont notées l. NNN. §17 couvre les lignes 1293 à 1348.

Code : pose l (`21031e1076`), `src/modules/v2/**`, soit 223 fichiers hors bancs et environ 19 800 lignes. Les autres sources sont :
- `docs/v2-1216/RECETTE.md` ;
- `docs/v2-1216/REGISTRE-LIVRAISON.md` (fichier généré) ;
- les fiches `docs/schalter/concept-v2-*.md`.

Méthode : j'ai lu chaque phrase du concept et je l'ai rapprochée du code, ou de l'écart. Pour la preuve, j'ai lu le fichier et sa ligne, puis le banc qui le prouve. Je n'ai rien supposé au-delà.

Classes (même modèle que AUDIT-10-5-12) :
- **OUBLI** : le concept le demande et le code l'a presque ; il manque un détail.
- **ERREUR** : le code ou la documentation dit ou fait autre chose que ce qu'ils annoncent.
- **MANQUE** : rien dans le code.
- **Couvert** : trouvé, avec sa preuve.

Ce qui est corrigé dans ce lot passe par la clé `concept:v2_pilot_1218` (AUS). Le banc est `src/modules/v2/pilot/__tests__/pilot-1218.test.js` (11/11 en UTC et en Berlin).

Particularité de §17 : c'est un chapitre d'**organisation**. Il fixe l'ordre des lots, la première tranche, les phases et le pilote. Chaque lot L0 à L7 renvoie donc à un dossier de moteurs ; l'audit vérifie que le livrable **et** sa « validation avant d'élargir » existent et sont prouvés par un banc.

## §17.1 Ordre de réalisation (l. 1295-1310)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1297 « L0 à L7 … ordre proposé ; P0-P2 réservés au ch. 09 ; ni budget ni durée » | Un dossier existe par lot : `l0` ; `dossier` (L1) ; `personal`, `ressourcen` et `szenario` (L2) ; `ansicht` et `anschluss` (L3) ; `ziel` (L4) ; `resilienz` (L5) ; `gedaechtnis` (L6) ; `autonomie` et `ausfuehrung` (L7). Chacun a sa clé AUS. Les P0 à P2 ne servent qu'au scénario du ch. 09 (`szenario/krise.js`). | Couvert | `docs/v2-1216/COUVERTURE.md` ; clés `concept:v2_<lot>_1216` |
| l. 1301 L0 livrable : « unités, sources, fenêtres et états de lecture » | `messwert` (unité, type mesuré ou « nicht gemessen », source, fenêtre), `quelle` (lue ou non lue), `fenster`. | Couvert | `l0/messung.js:30,84,98` |
| l. 1301 L0 « reproduction des six essais » | E1 à E6 sont au catalogue de recette, chacun avec son moteur et son banc. | Couvert | `recette/katalog.js:28-35` ; bancs `l0/__tests__/sechs-versuche.test.js` et `recette/__tests__/recette.test.js` |
| l. 1301 L0 « corriger l'alignement Q6 et retirer les conclusions non étayées » | L'alignement des semaines Q6 est en place et l'ancienne méthode est gardée, versionnée, pour comparaison. E5 : la « suggestion positive » est retirée. | Couvert | `gedaechtnis/wochen.js:2,134` ; `l0/regeln.js:177` (`wochenPaare`) ; `recette/katalog.js:34` |
| l. 1301 L0 validation « retrouver la base de chaque chiffre ; aucune perte déduite d'une absence de mesure » | Un `messwert` sans valeur vaut « nicht gemessen », jamais 0. Une `summe` avec une part inconnue est marquée partielle. | Couvert | `l0/messung.js:39-74` |
| l. 1301 L0 validation « chaque écart de l'audit reproduit ou expliqué sur la version candidate » | Le catalogue calcule l'état de chaque cas (`stand`) d'après les bancs présents. Un cas sans moteur livré reste « en attente », jamais retiré. | Couvert | `recette/katalog.js:3-6`, `recette/geprueft.gen.js` |
| l. 1302 L1 livrable : « dossier d'engagement et relations datées entre postes, personnes et ressources ; segments communs aux alertes » | `einsatzDossier` ; relations `{ von, nach, typ, bindung, segment [von, bis) }`, validées ; `exposition`, qui fait l'union des segments par alerte. | Couvert | `dossier/einsatzDossier.js:70`, `dossier/beziehung.js:4,61`, `dossier/segmente.js:62` |
| l. 1302 L1 validation « du poste à la ressource et en sens inverse, les mêmes dépendances ; heures distinctes réconciliées » | `hinUndZurueck` va du poste à la ressource et `wasHaengtAb` fait le sens inverse ; `bereitMinuten` et `expositionZusammenfassung` comptent l'union, jamais la somme. | Couvert | `dossier/graph.js:78,97` ; `dossier/segmente.js:109,131` ; banc `dossier/__tests__/dossier.test.js` |
| l. 1303 L2 livrable : « affectation commune, chantier daté, cumul du matériel, personnes par nuit, mobilité sur copie » | Affectation commune : `personal/motor.js` et le solveur `ziel/loeser.js`. Chantier daté : `neueBaustellePruefen` et `vergleichAB`. Matériel : `materialPruefen`. Nuits : `bettenPruefen` et `bedarfNaechte`. Mobilité : `fahrzeugePruefen` et `mitfahrerBetroffen`. Tout tourne sur une copie (`kopie: true`). | Couvert | `szenario/neueBaustelle.js:48,105`, `ressourcen/material.js:77`, `ressourcen/betten.js:49,78`, `ressourcen/fahrzeug.js:93`, `resilienz/mobilitaet.js:22` |
| l. 1303 L2 validation « SI/SA, jours dispersés, lits et radios ; aucun acte métier » | Ce sont E1 (SI/SA), E2 (jours dispersés), E3 (lits nuit par nuit) et E6 (radios, stock partagé), tous dans la recette. Les moteurs sont purs : aucune écriture. | Couvert | `recette/katalog.js:30-35` ; bancs `personal/__tests__/reinheit.test.js`, `resilienz/__tests__/reinheit.test.js`, `recette/__tests__/recette.test.js` |
| l. 1304 L3 livrable : « accès depuis les écrans existants, priorités personnelles, comparaison ordinateur et téléphone » | Les écrans s'ouvrent depuis les écrans d'aujourd'hui : `planHost`, `mz/host`, `ergebnisHost`, `stadtHost`. Les priorités par profil viennent de `mzModell`. Le comparateur s'affiche en cartes sous 46rem et en tableau au-dessus. | Couvert | `ansicht/planHost.jsx`, `ansicht/mz/modell.js:168`, `ansicht/stil.js:79-88` |
| l. 1304 L3 validation « chaque rôle retrouve le même dossier avec le niveau de détail permis et peut revenir au point de départ » | L'identifiant de verdict est stable (`kern/verdikt.js`) ; la visibilité par profil vient de `propagation/sichtbarkeit.js` ; le retour au point de départ, de `warum/ruecksprung.js`. | Couvert | `ansicht/warum/ruecksprung.js:12-24` ; banc `ansicht/warum/__tests__/warum-dossier-1218.test.jsx` |
| l. 1305 L4 livrable : « objectif, engagements protégés, variantes, coût marginal, conséquences sur les autres sites » | `mandat` a six champs, dont la liste des engagements protégés. `varianten` en produit trois au plus : référence, sobre, robuste. Elle donne aussi les solutions rejetées et leur motif, les conséquences sur les autres chantiers et les hypothèses qui décident. `mehrkosten` ne donne un coût marginal que si les deux totaux sont complets. | Couvert | `ziel/mandat.js:2-4`, `ziel/varianten.js:2-12`, `ziel/kosten.js:43` |
| l. 1305 L4 validation « plans du ch. 09 vérifiables ; hypothèses déterminantes et postes sans solution accessibles » | Le scénario du ch. 09 passe par les vrais moteurs : `szenario/krise.js` et `nachweis.js`. Les hypothèses et les postes encore ouverts figurent dans la sortie des variantes. | Couvert | `szenario/krise.js`, `szenario/nachweis.js` ; banc `ziel/__tests__/ziel.test.js` |
| l. 1306 L5 livrable : « retrait de ressources, derniers instants utiles, repli, coût après réservation » | Le retrait est rejoué véhicule par véhicule, logement par logement et titulaire par titulaire (`bruchstellen`). Les autres pièces sont `letzterMoment`, `ersatz` (meilleure affectation commune sans la ressource) et `kosten` (deux lectures : contre la décision initiale, et coût évitable). | Couvert | `resilienz/ruptur.js:2-12,147`, `resilienz/letzterMoment.js:36`, `resilienz/ersatz.js`, `resilienz/kosten.js:2-10` |
| l. 1306 L5 validation « perte de véhicule, lit, titulaire → engagements touchés et alternatives indépendantes » | Un repli qui dépend de la même ressource n'en est pas un : `wegMitGemeinsamen` retire aussi tout ce qui partage une dépendance. | Couvert | `resilienz/ruptur.js:9-12,33` ; banc `resilienz/__tests__/` |
| l. 1307 L6 livrable : « décisions reliées aux actes, observations et résultats économiques ; rejeu, prévisions, corrections » | `dossierBezug` reprend les identifiants et la trace de T-A. `beweisLesen` tient la preuve, `wirtschaft` la facture, l'avoir et l'encaissement, `nachspielen` le rejeu (quatre dates, corrections postérieures). | Couvert | `gedaechtnis/dossierBezug.js:2-12`, `gedaechtnis/beweis.js:46`, `gedaechtnis/wirtschaft.js`, `gedaechtnis/nachspielen.js:2-10` |
| l. 1307 L6 validation « un clic sans exécution ne reçoit aucun gain ; périodes comparées alignées » | Le clic sans exécution ne reçoit aucun gain (`istBelegt` exige une confirmation datée). Les semaines sont alignées par Q6 avant tout apprentissage. | Couvert | `gedaechtnis/beweis.js:4-5`, `ausfuehrung/wirkung.js:4`, `gedaechtnis/wochen.js` |
| l. 1307 L6 validation « un second responsable retrouve le dossier » | Le moteur sait faire : `entscheidungsId` est stable, la passation est réglée par `zugriff` et le retour par `rueckkehr`. **Mais aucun dossier de décision V2 n'est enregistré** : il n'y a ni table ni état, et aucune des migrations `*v2*` de pose l ne stocke de dossier. Un second responsable ne peut donc rien retrouver après la séance. | MANQUE (lot K1) | `dossier/entscheidung.js:54,70` ; `szenario/profile.js:199-215` ; `supabase/migrations/*v2*` |
| l. 1308 L7 livrable : « extension contrôlée aux gestes autorisés, surveillance, opposition, reprise et arrêt par domaine » | Les portes suivent l'ordre du 14.6. Seuls les gestes Autopilot qui existent passent ; un geste inconnu est refusé. Opposition : au niveau 4 et plus, une annonce, puis 24 Std. sans « Nein ». Reprise : `wiederaufnahme`. Arrêt par domaine : clés `autopilot:<d>_1214`. Surveillance : R8, `zwilling_ueberwachung_stand`. | Couvert | `ausfuehrung/tore.js:2-12,104`, `ausfuehrung/wiederaufnahme.js:26-65`, `ansicht/ueberwachung/register.js` |
| l. 1308 L7 validation « paie et envois de justificatifs carburant protégés » | Paie : toujours niveau 1, jamais lue. Les justificatifs carburant ne partent jamais automatiquement vers Lexoffice (règle « mensch »). | Couvert | `autonomie/zulaessigkeit.js:18,44,104-106` ; `ausfuehrung/tore.js:49-50,101` |
| l. 1310 « prévoir dès L1 les identifiants de décision et la trace des opérations » | `entscheidungsId`, `variantenId`, `operationsSchluessel` (au format clientRequestId d'Autopilot) et `operationsId`. La trace des opérations a des statuts et des réponses datées. | Couvert | `dossier/entscheidung.js:4,54-60,128` |
| l. 1310 « une erreur de lecture ou un risque de geste non autorisé → examen immédiat, indépendamment du calendrier » | C'est une règle d'organisation ; aucun code n'est attendu. Côté moteur, un changement de droit suspend les gestes non partis (`gesten: "aussetzen"`). | Couvert (organisation) | `anschluss/neuberechnen.js:9,31,194` |

## §17.2 Première tranche (l. 1312-1324)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1314 la question « deux chantiers, un agent, sans vacation découverte » | La question est `FRAGE`. Le moteur de prod est `koennenTeilen`, et la page ne refait aucun calcul. | Couvert | `ansicht/tranche172.js:15-24`, `personal/fragen.js:28` |
| l. 1316 ① deux besoins simultanés et candidats admissibles sur l'état de référence | A (Team R + SI) et B (Team R + SA), même nuit, tous deux fermes. Candidat : X (SI et SA). Données inventées, datées. | Couvert | `tranche172.js:5-8,41-50` |
| l. 1317 ② réponses locales et conséquence de leur combinaison | Tableau « einzeln / zusammen » (`vergleich`, `lokal` contre `gemeinsam`). | Couvert | `tranche172.js:85-89` ; banc `personal/__tests__/fragen.test.js` |
| l. 1318 ③ poste manquant, équipe empêchée, engagements protégés, motif compréhensible | Les verdicts donnent `fehlend` et `gruende` (en allemand). Une équipe est indivisible (contrat §2 règle 2). Les engagements fermes sont marqués (`geschuetzt`, « fest »). | Couvert | `tranche172.js:61-66,74-78` |
| l. 1319 ④ renfort fictif sur copie, recalcul, ce qu'il résout exactement | `mitVerstaerkung` avec Y, et un tableau avant/après : postes, équipes, Std. Le coût du renfort reste « nicht gemessen ». L'entrée n'est pas modifiée. | Couvert | `tranche172.js:93-98`, `personal/fragen.js:68` ; banc `fragen.test.js` (17.2 ④) |
| l. 1320 ⑤ résultat sur Lage, dans le planning **et dans le comparateur**, avec un identifiant commun | Même id de verdict sur Lage, Wochenplan et Dossier (banc r34). **Le comparateur V2Vergleich ne porte pas l'id de la tranche** : la recette appelle « comparateur » le tableau einzeln / zusammen du Dossier (RECETTE.md:112), alors que l'écran Vergleich montre le monde du ch. 09. | OUBLI (lot K4) | `docs/v2-1216/RECETTE.md:112` ; `ansicht/V2Vergleich.jsx` |
| l. 1321 ⑥ sans renfort, sites inversés, dimanche soir, source obligatoire coupée | Quatre scénarios : `normal`, `tausch`, `sonntag`, `quelle`. Si la source manque, la réponse n'est jamais « ja ». | Couvert | `tranche172.js:18-23,30` ; banc `recette/__tests__/r34-ecrans-chromium.test.js` (étapes 6-7) |
| l. 1322 ⑦ personne ne reçoit de message, aucune affectation réelle | `kopie: true` et `schreibt: false`. Des espions surveillent toutes les portes d'écriture du navigateur et le réseau : aucune activité. La contre-épreuve vérifie que les espions voient bien une écriture quand il y en a une. | Couvert | `tranche172.js:12,103` ; banc r34 (étape 7 + contre-épreuve) |
| l. 1324 « étiquetés « personnel uniquement » jusqu'à la vérification des autres ressources » | Copie : « nur Personal geprüft · Fahrzeug und Bett kommen im nächsten Schritt ». Données réelles (LOT 4f) : `nichtGeprueftText` calcule, Schicht par Schicht, ce qui n'est pas jugé. L'étiquette disparaît seulement quand le domaine est lu et qu'un besoin y est enregistré. | Couvert | `ansicht/V2Dossier.jsx:58` ; `anschluss/echt.js:101-110`, `anschluss/gesamtEcht.js:2-17` |
| l. 1324 « la tranche suivante ajoute véhicule, nuitée et matériel ; puis chantier C, coût marginal, confirmations » | `gesamtPruefen` juge personnel, véhicules, lits et matériel sur le même calendrier. Le chantier C et le coût sont traités par le scénario du ch. 09 (`krise.js`, « Kosten prüfen ») et par `ziel/kosten.js`. | Couvert | `szenario/gesamt.js`, `anschluss/gesamtEcht.js:3-4`, `szenario/krise.js:200` |

## §17.3 Déploiement proposé aux équipes (l. 1326-1336)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1330 Référence : « données fictives stables, scénarios datés ; résultats attendus écrits avant le calcul » | Chaque cas de recette porte son `erwartet`, écrit dans le catalogue. Les copies fictives sont datées. | Couvert | `recette/katalog.js:11-12`, `ansicht/lage/kopie.js`, `ansicht/terrain/fiktiv.js` |
| l. 1331 Comparaison : « lecture parallèle actuels et V2 ; divergences importantes expliquées ou corrigées » | La ligne V1 (« Diese Woche prüfen ») s'affiche à côté de chaque Schicht V2 (`v1Machbarkeit`, `v1Zeile`). **Aucune pièce ne relève les divergences ni n'exige leur explication.** **Corrigé P2 (moteur, clé AUS)** : `abweichungenFinden` compare V1 et V2 sur la même échelle ; il dit si V2 est plus stricte ou plus douce et compte « nicht beurteilbar » à part. Reste : aucun écran ne l'appelle (lot K2). | OUBLI → moteur corrigé | `anschluss/gesamtEcht.js:168-180`, `anschluss/echt.js:137` ; `pilot/pilot1218.js#abweichungenFinden` |
| l. 1332 Pilote sur lecture : « périmètre restreint, habilités, aucun acte automatique nouveau ; les équipes comprennent le résultat et les inconnues » | Lecture seule par clé (`concept:v2_echte_daten_1217`, AUS ; la copie revient si la lecture échoue). Les inconnues sont dites (« nicht gelesen », « Daten fehlen »). Visibilité par profil. | Couvert | `anschluss/schalter.js:1-25`, `anschluss/datenFehlen.js`, `propagation/sichtbarkeit.js` |
| l. 1333 Préparation : « dossiers réels préparés, accords et actions par les circuits autorisés ; chaque opération se relit et se rapproche de la décision » | `ausfuehren.js` rapproche la réponse de l'état relu. La preuve repose sur la relecture métier (`relesen`), jamais sur le clic. | Couvert (moteur) | `ausfuehrung/ausfuehren.js`, `ausfuehrung/wirkung.js:22` |
| l. 1334 Extension : « activation par domaine, geste **et population** ; surveillance, arrêt et retour démontrés » | Domaine : clés `autopilot:<d>_1214`. Geste : niveau par ligne du catalogue. Retour : clé AUS, app identique (bancs de chaque lot). Surveillance : R8. **Population : aucun moyen**. `read_from` est global ; aucune clé V2 ne vise un profil, une équipe ou une liste de personnes. | MANQUE (lot K3) | `lib/schalterKarte.js:26` ; `ausfuehrung/tore.js:22-24` |
| l. 1336 « suspendre si : déplacement silencieux d'une affectation protégée ; deux effets pour une demande ; dossier confidentiel hors droits ; simulation qui modifie le réel » | Chaque garde existe à part : engagements protégés (`geschuetzt`), idempotence (`operationsSchluessel`, `einmalJeSchluessel`), visibilité, `kopie: true` avec les espions r34. **Mais aucune règle ne les réunit pour dire « suspendre »**. **Corrigé P3 (clé AUS)** : `aussetzenPruefen` reprend les quatre motifs. Une mesure absente reste « nicht gemessen » et l'issue est « unklar », jamais « weiter ». Reste : brancher les compteurs réels (lot K2). | OUBLI → moteur corrigé | `pilot/pilot1218.js#aussetzenPruefen` ; `gedaechtnis/beweis.js:26` ; `dossier/entscheidung.js:60` |
| l. 1336 « isoler le lot sans interrompre les écrans métier » | Une clé AUS par lot. Avec la clé AUS, l'écran V1 est identique à l'octet (bancs « AUS = la base » de chaque lot). | Couvert | fiches `docs/schalter/concept-v2-*.md` |

## §17.4 Déroulé du pilote (l. 1340-1346)

| Concept | Constat | Classe | Où |
|---|---|---|---|
| l. 1342 « une Disposition, un responsable ressources, un décideur ; une semaine, deux sites ; engagements voisins même hors de la vue » | Le choix du périmètre est une décision d'organisation. La lecture couvre la semaine entière avec une fenêtre voisine (`zeitachse` « ganzer Plan, Nachbarfenster »). | Couvert (organisation) | `zeit/zeitachse.js:29` |
| l. 1342 « première revue sur données fictives, puis lecture autorisée en parallèle du planning » | `datenWahl` sert la copie fictive avec la clé AUS et la lecture réelle avec la clé AN. Si la lecture échoue, la copie revient avec la raison. | Couvert | `anschluss/schalter.js:13-23` |
| l. 1342 « le pilote ne crée aucune affectation, réservation ou communication » | `kopie: true` ; espions r34 ; Josan ne réserve jamais (CONTRAT §0). | Couvert | banc `recette/__tests__/r34-ecrans-chromium.test.js` |
| l. 1344 « à chaque différence : proposition actuelle, variante V2, versions lues, décision motivée ; motif parmi six ; rejouer chaque correction avec le cas révélateur » | Rien n'existait : ni fiche, ni motif, ni rejeu lié (REGISTRE 17.4 « dokumentiert, kein Code »). **Corrigé P1 (clé AUS)** : `abweichungPruefen` exige les quatre pièces et le motif parmi `GRUENDE` (six motifs du concept). Pour une correction (données, règle, solution manquée, explication), il exige aussi un rejeu vert avec le cas révélateur. Ce qui manque est nommé, rien n'est complété. Reste : stocker les fiches (lot K1/K2). | MANQUE → moteur corrigé | `pilot/pilot1218.js#abweichungPruefen`, `GRUENDE` |
| l. 1346 « Disposition, ressources, métier et direction valident chacun leur part » | Aucune trace des quatre validations par rôle. | MANQUE (lot K2) | — |
| l. 1346 « passer en préparation seulement si cas critiques expliqués, recettes vertes, arrêt testé ; sinon pilote en lecture » | Aucune règle. **Corrigé P4 (clé AUS)** : `passageEntscheiden` mène à `vorbereitung` seulement si les trois conditions sont vraies, sinon à `lesepilot` avec chaque raison. Une valeur inconnue reste « nicht gemessen » et ne vaut jamais oui. | MANQUE → moteur corrigé | `pilot/pilot1218.js#passageEntscheiden` |

## Corrigé dans ce lot (clé `concept:v2_pilot_1218`, AUS)

- **P1** : la fiche d'une différence (17.4).
- **P2** : les différences V1 / V2 (17.3, Comparaison).
- **P3** : les quatre motifs de suspension (17.3).
- **P4** : la décision de passage (17.4).
- **Les cinq phases** du 17.3 sont reprises en données (`PHASEN`).

Avec la clé AUS :
- `pilotStand` rend `null` ;
- aucun fichier de l'app n'importe le module (le banc le vérifie) ;
- l'app est identique à l'octet.

Le code est pur : aucune lecture, aucune écriture, aucun serveur, aucune paie.

Fichiers :
- `src/modules/v2/pilot/pilot1218.js` ;
- son banc ;
- la fiche `docs/schalter/concept-v2-pilot-1218.md` ;
- `fichenIndex.json`, régénéré par `node scripts/zwilling-fichen-index.mjs`.

Le REGISTRE-LIVRAISON est généré et lit les branches distantes : je ne l'ai pas régénéré, c'est la coordination qui le fait à la pose. Une fois régénéré, il devrait montrer 17.3 et 17.4 comme codés, avec un banc.

## Gros écarts → lots proposés

| Lot | Contenu | Concept | Taille |
|---|---|---|---|
| **K1** | Enregistrer les dossiers de décision V2 et les fiches de différence du pilote (table avec RLS par profil et visibilité de `sichtbarkeit`, ou réutilisation d'une trace existante), pour qu'un second responsable les retrouve après la séance. Prévoir la migration avec son inverse. | l. 1307, 1344 | 6-8 Std., 1 migration |
| **K2** | Brancher le pilote : sur l'écran réel (clé `v2_echte_daten`), relever P2 à partir de `v1Zeile` et des verdicts ; saisir la fiche P1, sans `<select>`, motifs en boutons ; consigner les validations de la Disposition, des ressources, du métier et de la direction ; alimenter P3 avec les compteurs réels (idempotence, espions, visibilité). | l. 1331, 1336, 1344, 1346 | 6-8 Std. |
| **K3** | Activation par population (17.3 « Extension ») : une clé V2 qui vise une liste de profils ou d'équipes. Serveur et client devraient lire la même règle. Aujourd'hui, `read_from` est global. | l. 1334 | 4-6 Std., 1 migration |
| **K4** | Porter l'identifiant de la tranche jusqu'au comparateur V2Vergleich (17.2 ⑤), ou acter dans le concept et la recette que le comparateur de la tranche est le tableau einzeln / zusammen du Dossier. | l. 1320 | 1-2 Std. |

## Chiffres

§17 se découpe en 45 constats :
- 37 couverts, dont 3 relèvent de l'organisation ou ne sont couverts que côté moteur ;
- 3 OUBLI : 2 corrigés côté moteur (P2, P3) et 1 ouvert (K4) ;
- 5 MANQUE : 2 corrigés côté moteur (P1, P4) et 3 ouverts (K1 pour L6 et le stockage, K2 pour les validations par rôle, K3 pour la population).

Je n'ai trouvé aucune ERREUR : aucun code ne dit autre chose que ce qu'il fait.
