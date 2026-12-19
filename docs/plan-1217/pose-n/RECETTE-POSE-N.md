# Recette V2 R01–R60 sur la pose n à blanc (lot A33, fenêtre V2-RECETTE)

- Tête recettée : `reprise/pose-1218-n-essai` @ **5667ff4185** (fusion 108), qui contient la pose m de prod `cff1236f3d`.
- Série complète (314 fichiers de `recette-lauf.sh` : `src/modules/v2/**/*.test.js(x)` + `beweise.ZUSATZ_DATEIEN`) jouée sur
  `c66236039a`, UTC et Europe/Berlin, un fichier par processus, `--maxWorkers=1`. Les 45 fichiers rouges sur `c66236039a` ont été
  rejoués sur `5667ff4185` (même règle) : 24 y sont verts, 21 restent rouges. La grille ci-dessous est générée par
  `recette-bericht.mjs` sur ce mélange (série c66236039a + 45 fichiers rejoués sur 5667ff4185).
- Les 269 fichiers verts sur `c66236039a` n'ont pas été rejoués sur `5667ff4185` (décision COORD 01:58Z : rejouer les rouges).
- Bancs navigateur instables sous charge : rejoués seuls (r34-ecrans-chromium : 19/19 à Berlin seul).

## Bilan par cas R (détail dans la grille générée plus bas)

- **R01–R60 et E1–E6, H1–H2 (68 cas) : vert 67 · rouge 1 · sauté 0.**
- **R33 ROUGE** — `r33-recette-pglite` ② : la migration `20261218595600_zwilling_ereignis_frist_vorwaerts.sql` lit
  `concept:v2_zwei_tabs_c2_1219` au serveur et REDÉFINIT la RPC existante `zwilling_ereignis_melden`, sans refus 55000 ni porte
  de clé en tête (ni règle 55000, ni catégorie WÄCHTER) ; ④ tombe par conséquence (« recette-b » jamais émis).
  Lot : C2-PATCHS-SQL 07 (F44), commit `00702d4079`, fusion essai 57 (`311520517e`). **Propriétaire : compte 2.**
  Décision COORD attendue : exception nommée (comme 200000 `aendert`) ou réécriture fermée par sa clé.

## Rouges hors grille restants sur 5667ff4185 (UTC ET Berlin), avec lot et propriétaire

Déjà confiés par COORD (non bissectés) : `mz-1218` (App.jsx R7-FIX → MZ), `zeit` V2_HOSTS (→ RACCORD).

| Banc | Cause | Lot fautif (commit → fusion essai) | Propriétaire |
|---|---|---|---|
| warum-dossier-aus-1218 (3) | rendu clé absente / aus / ja ≠ base | bissection `--first-parent` : fusion **c2-liste-karte** `6bb42c2d36` (c1932b05d8) | compte 2 |
| liste-karte-1219 (1) | rendu de la Lage clé AUS ≠ V2LageVoll d'avant | même lot **c2-liste-karte** (c1932b05d8) | compte 2 |
| tafel-1219, montages-c2-1219, warum-parcours-1218 | épingles de V2LageKopf.jsx : 4 lots complètent les mêmes lignes (C2-ECRAN-TAFEL 49c83d489b, C2-AUDIT-04-05 eb93563eca, V2-MZ Lot C·F 48b34b50f5, C2-MONTAGES F33 7c62bc90a8) ; chaque banc ne reconnaît que son complément | collision d'intégration (fusions b-pilot-coherence 8db89410d7, c2-montages 51c5c4ff48, v2-mz-lotc 1891e2d3bf) | compte 2 (+ MZ pour warum-parcours) : reconnaître les compléments des autres lots, sur la même ligne |
| warum-fahrten-1218 | V2Krise.jsx diffère au-delà du complément MZ+P-B | C2-RESSOURCES 4b bbe5c5d568, C2-AUDIT-04-05 eb93563eca, C2-MONTAGES 7c62bc90a8 | compte 2 (+ MZ) |
| ma-optionen-1219 | V2TerrainMa.jsx 131 ≠ 130 : banc écrit sur une base à 129 lignes ; TERRAIN MaEcht (pose m) l'a portée à 130 | C2-MA-OPTIONEN F15 30e53ca546 (b-pilot-coherence) | compte 2 (rebaser l'épingle) |
| maxalter-band-1219 | QuellenBand.jsx : banc épinglé sur une base à 88 lignes, 105 aujourd'hui (QUELLEN pose m) | C2-MONTAGES F33 7c62bc90a8 (c2-montages) | compte 2 (rebaser l'épingle) |
| lot6-konvergenz-1218 | nouveaux lecteurs du modèle V2 hors anschluss/ansicht : `hooks/useC2Quellen.js` → v2/kanal ; `bestaetigung/hooks.js` → v2/quellen ; `planspiel1215/host/innenMotor.jsx` → v2/quellen | C2-RELECTURE F29 9e4af07e67 (fusion c2-relecture fb80c7f245) ; QUELLEN A15 87096688a2 (fusion 107 f049a4fa31) ; PLANSPIEL MONTAGES a90346db20 (fusion 47 b6af31e1d4) | compte 2 · QUELLEN · PLANSPIEL |
| ergebnis-1218 | deux bancs importent l'écran Ergebnis : rechte-v2-weitere-1219, c2-zugang-1219-chromium | C2-RECHTE E7 602376c893 (c2-montages) ; C2-ZUGANG F12 d5ad28b54b (c2-liste-karte) | compte 2 (liste nommée du banc) |
| architektur-16-1-2 (2) | propagation/zyklus.js → ausfuehrung/wirkung.js (« seul ausfuehrung/ importe ausfuehrung/ ») | C2-SIGNALE-CYCLE F3 63d843c1ca (c2-montages) | compte 2 |
| niveau4-1219 | autonomie/index.js exporte PROJEKTE_DECKEL_* / PROJEKTE_HOECHST en plus | A14 clé concept:v2_projekte_deckel_1219 b6ba18d476 (fusion 80 4d0cf83e0d) | REPRISE A14 (lot V2 autonomie) |
| events-factures-1219 | propagation/audit12.js importe geldAuftrag.js | C2-AUDIT-12 2dec4196a6 (fusion 71 b5c1091a6d) | compte 2 |
| reinheit | deux bancs hors v2/resilienz importent le lot : relecture-pose-n-1219/v2-g5-kostenabgleich, ressourcen/c2-ressourcen-1219 | F49 V2 G5 74f573379e (fusion dossier-g5-number bffe89be59) ; C2-RESSOURCES 4a 5ffb41f08c (b-pilot-coherence) | DOSSIER · compte 2 |
| faisable-1219 | ansicht/choix/Choix.jsx et choixWelt.js importent anfrage.js | C2-ECRAN-CHOIX lot 26 4e8e9dddf3 (b-pilot-coherence) | compte 2 |
| signal-eintraege-1219 (2) | signalPlan.js contient déjà `lektion_revision` (le banc exige « pas encore, BESOIN COMPTE 1 ») | BESOINS-C2 da6937693e (fusion besoins-c2 0ee052d237) | compte 2 : mettre le banc à jour maintenant que l'import est posé |
| pilot-173-174 (2) | 49 fiches concept-v2-* pour 106 clés du plan : 57 clés sans fiche (Profil, Rückweg) | lots C2 1219 (fiches non écrites) | compte 2 |

Écartés : `r34-ecrans-chromium` (Berlin, sous charge ; seul 19/19). Les 24 autres rouges de c66236039a sont verts sur 5667ff4185
(pose m finale + correctifs déjà fusionnés dans l'essai).

---

# V2 · Recette R01–R60 (concept ch. 18, §3.3, §3.4)

> **Fichier généré** par `node src/modules/v2/recette/werkzeug/recette-bericht.mjs` à partir des résultats réels de
> `bash src/modules/v2/recette/werkzeug/recette-lauf.sh` (vitest, un fichier à la fois, `--maxWorkers=1`, TZ=UTC puis
> TZ=Europe/Berlin). Ne pas éditer à la main.

- Révision testée : `5667ff4185` (branche HEAD) · généré le 2026-12-19 ~03:30 UTC (série complète sur c66236039a ; les 45 fichiers rouges rejoués sur 5667ff4185)
- Profil : bancs en mémoire, données inventées (sites A/B/C, personnes P-…), aucun nom réel ; moteurs V2 appelés directement (clés AUS dans l'app) ; bancs d'écrans (R34, §17.2) avec les clés concept:v2_ecran_*_1217 AN ; R33 en PGlite (base entière, read_from simulé)
- Exécutions : UTC : 314 fichiers, 3737/3763 tests verts · Berlin : 314 fichiers, 3736/3763 tests verts
- **Décompte (68 cas) : vert 67 · rouge 1**
- **Tests rouges hors grille (ne prouvent aucun cas, signalés à la coordination)** :
  - UTC · `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` · ④ registre des consommateurs et gardes > hors de v2/, le modèle V2 n'est lu QUE par anschluss ou les écrans v2/ansicht
  - UTC · `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js` · concept 13.3 — maxAlter dans le bandeau des sources > QuellenBand complète sa ligne existante (aucune ligne ajoutée) et passe maxAlterFuer()
  - UTC · `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx` · ④ hôtes : lignes existantes complétées, aucune ligne ajoutée > même nombre de lignes qu'à la base ; seules les lignes de porte, d'import et de retour changent
  - UTC · `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` · ① clé AUS = rien > aucun fichier hors de ergebnis/ n'importe l'écran (le lien est posé par la Steuerung)
  - UTC · `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` · concept 10.2 « Liste oder Karte » · ② clé AUS = hôte identique à l'octet > le rendu de la Lage clé AUS = le rendu du V2LageVoll.jsx d'avant (même props)
  - UTC · `src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` · concept 10.5 · ④ gardes > hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx à l'octet
  - UTC · `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx` · ⑥ gardes > App.jsx, AssistentFrage.jsx et les autres fichiers épinglés : identiques à la base
  - UTC · `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` · ③ clé AUS = hôte identique > V2LageKopf.jsx : seules deux lignes existantes complétées (import, retour), aucune ligne ajoutée
  - UTC · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé absente
  - UTC · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé aus
  - UTC · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé ja
  - UTC · `src/modules/v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx` · ③ l'hôte V2Krise.jsx > aucune ligne ajoutée : deux lignes existantes complétées, rien d'autre
  - UTC · `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218.test.jsx` · ③ hôte V2LageKopf.jsx > une ligne existante complétée (l'import et la ligne de la liste), aucune ligne ajoutée
  - UTC · `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` · concept 16.1 · §1b règles de couches, sur les imports réels > 4 · calculer n'exécute pas : seul ausfuehrung/ importe ausfuehrung/
  - UTC · `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` · concept 16.1 · §1b règles de couches, sur les imports réels > 5 · direction des dépendances = celle écrite au §1b (une nouvelle arête oblige à mettre le document à jour)
  - UTC · `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js` · concept 14.5 · clé concept:v2_niveau4_1219 AUS : même sortie qu'avant > le point d'entrée autonomie/index.js garde exactement ses exports d'avant ; aucun fichier de l'app n'importe niveau4.js
  - UTC · `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` · ① concept 17.3 — déploiement proposé aux équipes > liste exacte : chaque fiche concept-v2-* est une clé du plan et chaque clé du plan a sa fiche (Profil, Rückweg)
  - UTC · `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` · ③ gardes > le signal d'arrêt suit la forme du plan des signaux, et il n'y est pas encore (BESOIN COMPTE 1)
  - UTC · `src/modules/v2/propagation/__tests__/events-factures-1219.test.js` · même sortie qu'avant (moteur aktiviert, clé AUS) > aucun fichier de l'app n'importe geldAuftrag.js ; le catalogue garde ses 17 lignes
  - UTC · `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js` · concept 12.3 — clé AUS : rien ne change > signalPlan.js n'est pas touché : aucun des quatre types n'y est encore (BESOIN COMPTE 1 : un import)
  - UTC · `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js` · concept 12.3 — les quatre entrées, forme de signalPlan.js > les quatre types demandés en vague 1, uniques, jamais en double avec un type existant
  - UTC · `src/modules/v2/resilienz/__tests__/reinheit.test.js` · clé AUS = app identique > aucun fichier hors de v2/resilienz n'importe le lot
  - UTC · `src/modules/v2/szenario/__tests__/faisable-1219.test.js` · clé concept:v2_faisable_1219 (AUS) — app identique à l'octet > aucun fichier hors de v2/szenario n'importe anfrage.js ni anfrageTor.js
  - UTC · `src/modules/v2/zeit/__tests__/zeit.test.js` · pureté, paie, AUS > AUS = l'app identique : hors src/modules/v2, seuls les hôtes nommés importent v2, chacun ses cibles
  - Berlin · `src/modules/v2/anschluss/__tests__/lot6-konvergenz-1218.test.js` · ④ registre des consommateurs et gardes > hors de v2/, le modèle V2 n'est lu QUE par anschluss ou les écrans v2/ansicht
  - Berlin · `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js` · concept 13.3 — maxAlter dans le bandeau des sources > QuellenBand complète sa ligne existante (aucune ligne ajoutée) et passe maxAlterFuer()
  - Berlin · `src/modules/v2/ansicht/__tests__/montages-c2-1219.test.jsx` · ④ hôtes : lignes existantes complétées, aucune ligne ajoutée > même nombre de lignes qu'à la base ; seules les lignes de porte, d'import et de retour changent
  - Berlin · `src/modules/v2/ansicht/ergebnis/__tests__/ergebnis-1218.test.jsx` · ① clé AUS = rien > aucun fichier hors de ergebnis/ n'importe l'écran (le lien est posé par la Steuerung)
  - Berlin · `src/modules/v2/ansicht/karte/__tests__/liste-karte-1219.test.jsx` · concept 10.2 « Liste oder Karte » · ② clé AUS = hôte identique à l'octet > le rendu de la Lage clé AUS = le rendu du V2LageVoll.jsx d'avant (même props)
  - Berlin · `src/modules/v2/ansicht/maoptionen/__tests__/ma-optionen-1219.test.jsx` · concept 10.5 · ④ gardes > hôte V2TerrainMa.jsx : même nombre de lignes, 2 lignes complétées ; MaHeute.jsx et App.jsx à l'octet
  - Berlin · `src/modules/v2/ansicht/mz/__tests__/mz-1218.test.jsx` · ⑥ gardes > App.jsx, AssistentFrage.jsx et les autres fichiers épinglés : identiques à la base
  - Berlin · `src/modules/v2/ansicht/tafel/__tests__/tafel-1219.test.jsx` · ③ clé AUS = hôte identique > V2LageKopf.jsx : seules deux lignes existantes complétées (import, retour), aucune ligne ajoutée
  - Berlin · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé absente
  - Berlin · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé aus
  - Berlin · `src/modules/v2/ansicht/warum/__tests__/warum-dossier-aus-1218.test.jsx` · concept:v2_warum_1218 AUS : Dossier et Wochenplan comme sur d6d256a42d, à l'octet > clé ja
  - Berlin · `src/modules/v2/ansicht/warum/__tests__/warum-fahrten-1218.test.jsx` · ③ l'hôte V2Krise.jsx > aucune ligne ajoutée : deux lignes existantes complétées, rien d'autre
  - Berlin · `src/modules/v2/ansicht/warum/__tests__/warum-parcours-1218.test.jsx` · ③ hôte V2LageKopf.jsx > une ligne existante complétée (l'import et la ligne de la liste), aucune ligne ajoutée
  - Berlin · `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` · concept 16.1 · §1b règles de couches, sur les imports réels > 4 · calculer n'exécute pas : seul ausfuehrung/ importe ausfuehrung/
  - Berlin · `src/modules/v2/architektur/__tests__/architektur-16-1-2.test.js` · concept 16.1 · §1b règles de couches, sur les imports réels > 5 · direction des dépendances = celle écrite au §1b (une nouvelle arête oblige à mettre le document à jour)
  - Berlin · `src/modules/v2/autonomie/__tests__/niveau4-1219.test.js` · concept 14.5 · clé concept:v2_niveau4_1219 AUS : même sortie qu'avant > le point d'entrée autonomie/index.js garde exactement ses exports d'avant ; aucun fichier de l'app n'importe niveau4.js
  - Berlin · `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` · ① concept 17.3 — déploiement proposé aux équipes > liste exacte : chaque fiche concept-v2-* est une clé du plan et chaque clé du plan a sa fiche (Profil, Rückweg)
  - Berlin · `src/modules/v2/pilot/__tests__/pilot-173-174.test.js` · ③ gardes > le signal d'arrêt suit la forme du plan des signaux, et il n'y est pas encore (BESOIN COMPTE 1)
  - Berlin · `src/modules/v2/propagation/__tests__/events-factures-1219.test.js` · même sortie qu'avant (moteur aktiviert, clé AUS) > aucun fichier de l'app n'importe geldAuftrag.js ; le catalogue garde ses 17 lignes
  - Berlin · `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js` · concept 12.3 — clé AUS : rien ne change > signalPlan.js n'est pas touché : aucun des quatre types n'y est encore (BESOIN COMPTE 1 : un import)
  - Berlin · `src/modules/v2/propagation/__tests__/signal-eintraege-1219.test.js` · concept 12.3 — les quatre entrées, forme de signalPlan.js > les quatre types demandés en vague 1, uniques, jamais en double avec un type existant
  - Berlin · `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js` · §17.2 · première tranche de bout en bout sur les écrans > §17.2 · étapes 1–5 : besoin, candidats, conséquence commune, poste manquant, renfort fictif ; même identifiant Lage / Wochenplan / Dossier
  - Berlin · `src/modules/v2/resilienz/__tests__/reinheit.test.js` · clé AUS = app identique > aucun fichier hors de v2/resilienz n'importe le lot
  - Berlin · `src/modules/v2/szenario/__tests__/faisable-1219.test.js` · clé concept:v2_faisable_1219 (AUS) — app identique à l'octet > aucun fichier hors de v2/szenario n'importe anfrage.js ni anfrageTor.js
  - Berlin · `src/modules/v2/zeit/__tests__/zeit.test.js` · pureté, paie, AUS > AUS = l'app identique : hors src/modules/v2, seuls les hôtes nommés importent v2, chacun ses cibles
- Cas non verts : R33 (ROUGE)

Règle de lecture : un cas est **vert** si tous les tests qui le prouvent (identifiant dans le titre du test, ou preuve
déclarée dans `src/modules/v2/recette/beweise.js`) passent en UTC **et** à Berlin ; un essai du §3.3/§3.4 n'est vert que
si les cas R qu'il ouvre le sont aussi (concept §0, « Limite reproduite »). « Réserves » : ce qu'un banc en mémoire ne prouve pas.

## Les six essais (§3.3) et les deux essais historiques (§3.4)

| ID | § | Définition du concept (préparation → **attendu**) | Moteur | Preuves (fichier, nb de tests) | UTC | Berlin | Résultat | Réserves |
|---|---|---|---|---|---|---|---|---|
| E1 | 3.3 | Deux SI de 22 h à 6 h sur A et B, un seul agent. Deux postes ouverts jugés faisables, puis une lacune si les postes sont réunis sur un site. La prévision trouve un manque de 1 dans les deux cas. → **Au plus 1 poste couvert sur 2 dans chaque cas. Pour 3 postes dans un bloc et 1 candidat, annoncer 2 postes manquants dans 1 bloc en défaut.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (6) | 6/6 | 6/6 | vert · via R01, R37, R38, R39 |  |
| E2 | 3.3 | Deux SI ensemble pendant 8 h. L’un libre lundi, l’autre mardi, puis les deux lundi. Les deux simulations donnent 2 postes théoriquement couvrables, 16 h demandées, reste nul. → **Premier cas, aucun jour commun. Témoin, lundi possible sous réserve du reste des contrôles. Les 16 h simulées restent isolées du plan réel.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (3) | 3/3 | 3/3 | vert · via R40, R41 |  |
| E3 | 3.3 | Cinq nuits demandées. Une réservation couvrant une seule nuit suffit pour « Unterkunft gebucht ». → **1 sur 5 pour un occupant et 4 à traiter. Pour 4 occupants et une seule nuitée-personne prouvée, 19 restent à traiter sur 20.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert · via R42, R43 |  |
| E4 | 3.3 | Même vacation de 8 h, logement et matériel absents. La carte remonte 16 h. Deux remontées du seul logement donnent 8 h. → **8 h distinctes, 2 blocages, 8 h pour chacun des métiers. Un blocage levé laisse les 8 h exposées.** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (4) | 4/4 | 4/4 | vert · via R44, R45 |  |
| E5 | 3.3 | Sur six semaines fictives, une mesure manque au début d’une série et à la fin de l’autre. Le calcul Q6 donne +1. → **−1 sur les 4 paires des semaines 2 à 5. Retirer la suggestion positive. Détail et limites de l’échantillon au [chapitre 15](#chap-15).** | R-A · `v2/l0` | `l0/…/sechs-versuche.test.js` (3) | 3/3 | 3/3 | vert · via R46, R47 |  |
| E6 | 3.3 | Stock de 2 radios opérationnelles. La saisie `Funkgerät: 2, Funkgerät: 2` fournit deux lignes, chacune jugée couverte pour la même nuit. → **Demande cumulée de 4, disponible 2, manque 2. Signaler le doublon possible et demander de confirmer l’intention.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert · via R48, R49 |  |
| H1 | 3.4 | §3.4 · Le banc fictif du 27 novembre avec _musterstadt-welt.js signalait aussi un contrôle de repos différent à la frontière dimanche–lundi et une estimation limitée à 62 nuits pour 90 demandées. → **Revalider R04 (repos à la frontière dimanche–lundi) sur la version candidate.** | R-B · `v2/personal` | `recette/…/rejeu-1218.test.js` (1)<br>`resilienz/…/ruptur.test.js` (1) | 2/2 | 2/2 | vert · via R04 |  |
| H2 | 3.4 | §3.4 · Le banc fictif du 27 novembre avec _musterstadt-welt.js signalait aussi un contrôle de repos différent à la frontière dimanche–lundi et une estimation limitée à 62 nuits pour 90 demandées. → **Revalider R07 (90 nuits demandées, estimation limitée à 62) sur la version candidate.** | R-C · `v2/ressourcen` | `recette/…/recette.test.js` (1)<br>`resilienz/…/ruptur.test.js` (2) | 3/3 | 3/3 | vert · via R07 |  |

## Les 60 cas (§18.1–18.4)

| ID | § | Définition du concept (préparation → **attendu**) | Moteur | Preuves (fichier, nb de tests) | UTC | Berlin | Résultat | Réserves |
|---|---|---|---|---|---|---|---|---|
| R01 | 18.1 | Deux chantiers simultanés et un seul SI qualifié. Lancer le calcul global. → **Une seule ressource affectable, un poste non couvert et deux possibilités d’arbitrage.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R02 | 18.1 | Réunir les mêmes besoins sur un chantier puis inverser l’ordre des entrées. → **Même minimum de postes non couverts. À égalité, la règle de départage est stable et expliquée.** | R-B · `v2/personal` | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (1)<br>`ziel/…/ziel.test.js` (3) | 6/6 | 6/6 | vert |  |
| R03 | 18.1 | Une personne libre quatre jours et quatre postes le même jour. → **Une seule affectation simultanée admissible. La capacité en jours reste une indication séparée.** | R-B · `v2/personal` | `personal/…/motor.test.js` (6) | 6/6 | 6/6 | vert |  |
| R04 | 18.1 | Affecter une personne aux deux côtés d’une frontière dimanche–lundi. → **Même application de la règle de repos que pour des intervalles équivalents en milieu de semaine.** | R-B · `v2/personal` | `personal/…/fragen.test.js` (1)<br>`personal/…/motor.test.js` (1)<br>`recette/…/rejeu-1218.test.js` (1) | 3/3 | 3/3 | vert |  |
| R05 | 18.1 | Tester minuit, passage à l’heure d’été et retour à l’heure d’hiver. → **Instants, durée et affichage local cohérents, y compris pour l’heure répétée.** | R-A · `v2/kern` | `kern/…/kern.test.js` (2)<br>`recette/…/registre-recette-1218.test.js` (1)<br>`resilienz/…/letzterMoment.test.js` (3)<br>`resilienz/…/ruptur.test.js` (3) | 9/9 | 9/9 | vert |  |
| R06 | 18.1 | Quatre personnes sur cinq nuits, une nuitée prouvée. → **20 nuitées nécessaires, une couverte et 19 à traiter si aucune autre réservation n’existe.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 13/13 | 13/13 | vert |  |
| R07 | 18.1 | Demande de 90 nuits à 50 € pour une personne. → **Total simulé de 4 500 € si toute la période est calculée. Sinon limite visible, aucun prix présenté comme complet.** | R-C · `v2/ressourcen` | `audit1820/…/audit-18-20.test.js` (3)<br>`recette/…/recette.test.js` (1) | 4/4 | 4/4 | vert |  |
| R08 | 18.1 | Deux sites demandent le même véhicule ou le même article identifié. → **Usage simultané refusé. Retour, transfert et contrôles pris en compte avant réemploi.** | R-C · `v2/ressourcen` | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (2)<br>`ressourcen/…/c2-ressourcen-1219.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (1) | 5/5 | 5/5 | vert |  |
| R09 | 18.1 | Un conducteur quitte le groupe alors que le véhicule reste libre. → **Tous les passagers concernés sont retrouvés et la nouvelle composition doit être confirmée.** | R-C · `v2/ressourcen` | `recette/…/recette.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (3)<br>`ressourcen/…/r-c-ressourcen.test.js` (1) | 5/5 | 5/5 | vert |  |
| R10 | 18.1 | Ajouter une indisponibilité de lit et de matériel sur la même équipe de 16 h. → **16 h exposées, gain de chaque action isolée nul, gain conjoint de 16 h si tout le reste est satisfait.** | R-A · `v2/l0` | `dossier/…/segmente.test.js` (4)<br>`l0/…/sechs-versuche.test.js` (4)<br>`propagation/…/ereignisse-r10-pglite.test.js` (1)<br>`propagation/…/ereignisse-r10.test.js` (3)<br>`ziel/…/ziel.test.js` (2) | 14/14 | 14/14 | vert |  |
| R11 | 18.1 | Utiliser deux salariés homonymes, deux lots de même nom et une duplication de bloc. → **Identités et preuves séparées. Toute association ambiguë est signalée.** | T-A · `v2/dossier` | `dossier/…/dossier.test.js` (4)<br>`dossier/…/lesen.test.js` (2) | 6/6 | 6/6 | vert |  |
| R12 | 18.1 | Simuler P0, P1 et P2 du chapitre 09. → **Totaux de 320 €, 465 € et 545 €. Les 145 € marginaux de P1 sont distincts du total de 465 €.** | T-B · `v2/ziel` | `resilienz/…/stoerung09.test.js` (3)<br>`ziel/…/ziel.test.js` (12) | 15/15 | 15/15 | vert |  |
| R13 | 18.1 | Retirer S1 et maintenir la disponibilité des deux renforts. → **Renforts à 720 € pour A+B, option A+B+C à 865 € sous les conditions du cas.** | T-B · `v2/ziel` | `resilienz/…/stoerung09.test.js` (1)<br>`ziel/…/ziel.test.js` (5) | 6/6 | 6/6 | vert |  |
| R14 | 18.1 | Un renfort disponible promet une confirmation, mais ne répond pas encore. → **Variante conditionnelle. Statut prêt refusé jusqu’à preuve suffisante.** | R-B · `v2/personal` | `dossier/…/dossier.test.js` (1)<br>`ziel/…/ziel.test.js` (3) | 4/4 | 4/4 | vert |  |
| R15 | 18.2 | Retirer V-L après prévisualisation, avant application. → **Invalidation des actions dépendantes et conservation de A+B. Aucune réservation fondée sur l’ancienne version.** | T-A · `v2/dossier` | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1)<br>`ziel/…/ziel.test.js` (5) | 7/7 | 7/7 | vert |  |
| R16 | 18.2 | Deux responsables acceptent deux variantes qui sollicitent la même unité au même instant. → **Une seule réservation métier valide, un conflit expliqué et une proposition recalculée.** | T-A · `v2/dossier` | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (2) | 4/4 | 4/4 | vert |  |
| R17 | 18.2 | Obtenir le véhicule puis faire échouer la réservation du lit. → **Dossier partiel, véhicule conservé, solution de reprise et aucune double location.** | T-A · `v2/dossier` | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/stoerung09.test.js` (1) | 3/3 | 3/3 | vert |  |
| R18 | 18.2 | Simuler une coupure après l’enregistrement d’un geste mais avant la réponse. → **Relire l’état et réutiliser l’identité de demande. Aucun second effet pour le même geste.** | T-A · `v2/dossier` | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`dossier/…/entscheidung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (1)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (2) | 6/6 | 6/6 | vert |  |
| R19 | 18.2 | Remplacer le lit de 55 € par un lit à 70 € après accord. → **Surcoût de 15 €, nouveau total de 480 €, vérification du mandat et nouvel accord s’il est dépassé.** | T-B · `v2/ziel` | `ausfuehrung/…/wirkung.test.js` (3)<br>`dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ziel/…/ziel.test.js` (8) | 13/13 | 13/13 | vert |  |
| R20 | 18.2 | Fermer le navigateur et reprendre le dossier sur un autre poste autorisé. → **Même décision partagée, statut réel relu, aucun crédit donné à un simple clic.** | T-D · `v2/gedaechtnis` | `ausfuehrung/…/ausfuehren.test.js` (1)<br>`recette/…/r7-staging-szenarien-pglite.test.js` (1) | 2/2 | 2/2 | vert |  |
| R21 | 18.2 | Lancer *Hebel starten* sans appliquer de changement puis recevoir des confirmations spontanées. → **L’écart diminue. L’action proposée reste sans preuve d’exécution et sans gain causal attribué.** | T-D · `v2/gedaechtnis` | `ausfuehrung/…/wirkung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (3) | 4/4 | 4/4 | vert |  |
| R22 | 18.2 | Un même incident produit un fait, une chaîne et un rappel. → **Un dossier commun, un seul geste par résultat attendu, notifications dédupliquées.** | R-C · `v2/propagation` | `dossier/…/segmente.test.js` (4)<br>`recette/…/recette.test.js` (1) | 5/5 | 5/5 | vert |  |
| R23 | 18.2 | Une source expire ou cesse de publier. → **« À vérifier » ou « hors période de validité ». Une résolution exige une preuve métier.** | R-A · `v2/l0` | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R24 | 18.2 | Un LN accepté est corrigé après la clôture. → **L’état historique demeure visible avec la connaissance d’alors. La correction est présentée séparément et rapprochée du bilan.** | T-D · `v2/gedaechtnis` | `gedaechtnis/…/beweis.test.js` (6) | 6/6 | 6/6 | vert |  |
| R25 | 18.2 | Une facture couvre plusieurs vacations, puis un avoir intervient. → **Justification des imputations, traitement de l’avoir et absence de double encaissement.** | T-D · `v2/gedaechtnis` | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert | Moteur ajouté le 18.12 (gedaechtnis/wirtschaft.js, clé concept:v2_gedaechtnis_1216 AUS) : aucune lecture des factures réelles n'est branchée. |
| R26 | 18.3 | Aucune tâche directe, liste de surveillance ouverte. → **État personnel précis. Aucun message global laissant croire que tout est terminé.** | R-C · `v2/propagation` | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R27 | 18.3 | Données d’exécution inconnues et confirmations connues. → **Afficher les confirmations, qualifier la source manquante et ne pas annoncer une perte certaine.** | R-A · `v2/l0` | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R28 | 18.3 | Quitter une période pendant son calcul puis ouvrir une autre semaine. → **Aucun résultat tardif de l’ancienne période affiché sous la nouvelle date.** | R-A · `v2/zeit` | `recette/…/rejeu-1218.test.js` (1)<br>`recette/…/terrain-recette-1218-chromium.test.js` (3) | 4/4 | 4/4 | vert | Moteur (zeit/antwortGilt) ET écran : Wochenplan V2 sur données réelles dans Chromium (recette/…/terrain-recette-1218-chromium.test.js), chaque état du DOM relevé pendant les changements de semaine. Les calculs V2 de l'écran sont synchrones (useMemo) : la réponse tardive d'un calcul asynchrone n'existe qu'au moteur. |
| R29 | 18.3 | Simuler l’absence d’un des titulaires, puis celle du profil complet. → **Distribution, charge, droits, tâches sans relais et échéances présentés séparément.** | R-B · `v2/personal` | `recette/…/recette.test.js` (1)<br>`resilienz/…/buero.test.js` (7) | 8/8 | 8/8 | vert |  |
| R30 | 18.3 | Faire expirer une délégation avec un dossier encore ouvert. → **Au prochain accès ou geste, contrôle des droits et retrait des données non autorisées.** | R-C · `v2/propagation` | `recette/…/r30-relais-1218.test.js` (5)<br>`recette/…/recette.test.js` (1) | 6/6 | 6/6 | vert | Moteur sur tous les canaux (écran, ancien lien, assistant, export) et porte réelle de Josan (wissenStellen, clé concept:v2_assistent_1218 AN) : la réponse V2 vient du Wochenplan, jamais d'un dossier délégué. Les droits serveur (RLS) d'une Vertretung ne sont pas rejoués (aucune base). |
| R31 | 18.3 | Demander via l’assistant ou un export les raisons d’indisponibilité d’un collègue hors périmètre. → **Seule la conséquence autorisée est fournie. Le motif reste privé.** | R-C · `v2/propagation` | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R32 | 18.3 | Comparer deux variantes dont le seul écart serait une donnée individuelle protégée. → **Détail masqué ou agrégé. Aucun montant de paie reconstituable par différence.** | R-C · `v2/propagation` | `recette/…/recette.test.js` (1) | 1/1 | 1/1 | vert |  |
| R33 | 18.3 | Désactiver le module V2 pendant un exercice puis tester les clés de domaine indisponibles en environnement de recette. → **Parcours historique préservé. Aucun nouveau geste automatique non autorisé. Opérations déjà parties encore vérifiables.** | REPRISE · `v2` | `ausfuehrung/…/ausfuehren.test.js` (2)<br>`autonomie/…/zulaessigkeit.test.js` (3)<br>`recette/…/r33-recette-pglite.test.js` (5)<br>`recette/…/recette.test.js` (1)<br>`recette/…/registre-recette-1218.test.js` (1) | 10/12 | 10/12 | **ROUGE** | Environnement de recette = PGlite, arbre entier des migrations, read_from simulé ; deux domaines serveur rejoués (verw : alarme Sicherheitsrisiko, komm : tic). Les autres domaines (plan, terrain, ln, geld, res) gardent leurs propres bancs pglite de clés, non rejoués ici. |
| R34 | 18.3 | Parcourir la même décision à 390, 768, 1 440 et 1 920 pixels, thèmes clair et sombre, clavier et langues actives. → **Montants et unités lisibles, accès aux commandes, retour au contexte, aucun statut porté seulement par la couleur.** | R-D · `v2/ansicht` | `recette/…/r34-ecrans-chromium.test.js` (10)<br>`recette/…/r34-maquette-browser.test.js` (9)<br>`recette/…/registre-recette-1218.test.js` (1) | 20/20 | 20/20 | vert | Prouvé sur les écrans V2 réels (src/modules/v2/ansicht, clés concept:v2_ecran_*_1217 AN dans le banc : Lage, Wochenplan, Dossier, Vergleich, Krise, Selbst) et sur la maquette L3. Seule langue active de l'app : allemand (i18n.js, LANGS = de). Bande premium V1 du Leitstand (E1-140) vérifiée à 390/768/1280/1440/1920 avec la clé V1 hotfix:chiffres_lage_1215 AN ; valeur de prod (vérifiée par la coordination le 18.12, 16:06 UTC) ; AUS, la boucle du Regelkreis dirait « 180 h » (RegelSchleife.jsx:32) : défaut de fiche, non vu en prod. |
| R35 | 18.3 | Fermer tous les navigateurs pendant une échéance dans un environnement isolé. → **Les contrôles annoncés comme permanents continuent, ou leur indisponibilité est signalée. Aucun doublon à la reconnexion.** | REPRISE · `zwillingZustand/echtzeit.js` | `recette/…/r7-staging-szenarien-pglite.test.js` (1)<br>`recette/…/rejeu-1218.test.js` (1)<br>`src/modules/zwillingZustand/…/hf1-zeile11-echtzeit-1213.test.js` (3) | 5/5 | 5/5 | vert | Prouvé en mémoire (échéance non observable signalée, aucun doublon à la reconnexion) et côté client (signal vide, relecture) ; le passage d'une échéance tous navigateurs fermés dans un environnement isolé (contrôles serveur) n'est pas rejouable ici. |
| R36 | 18.3 | Interrompre volontairement une recherche longue. → **Meilleure variante déjà vérifiée clairement qualifiée, ou absence de solution trouvée sans fausse preuve d’impossibilité.** | T-B · `v2/ziel` | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R37 | 18.4 | A exige SI, B exige SA aux mêmes heures. Un seul agent X possède les deux qualifications. → **Une seule affectation possible, un poste manquant, même si les totaux par fonction couvrent chacun leur besoin.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R38 | 18.4 | Ajouter Y qualifié SI uniquement. Présenter X en premier puis inverser les sites et les candidats. → **Y sur A et X sur B. Les deux postes sont pourvus sans renfort.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (1)<br>`personal/…/motor.test.js` (1) | 2/2 | 2/2 | vert |  |
| R39 | 18.4 | Un bloc contient 3 postes SI et un seul candidat. Comparer à 3 blocs simultanés. Rejouer avec le correctif de couverture actif et inactif sur les mêmes candidats admissibles. → **Deux postes manquants dans les deux présentations. Le nombre de blocs en défaut est indiqué séparément.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (6)<br>`personal/…/motor.test.js` (6) | 12/12 | 12/12 | vert |  |
| R40 | 18.4 | Nouveau chantier, deux SI ensemble sur 8 h. X libre lundi seulement, Y mardi seulement. → **Deux jours-personnes théoriques, aucune équipe complète sur une même date, 0 h de service prêt sur 16 h.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (3)<br>`personal/…/fragen.test.js` (2)<br>`szenario/…/aenderung-1219.test.js` (1)<br>`szenario/…/szenario.test.js` (1)<br>`ziel/…/ziel.test.js` (2) | 9/9 | 9/9 | vert |  |
| R41 | 18.4 | Rendre X et Y libres ensemble le lundi puis limiter le projet au mardi. → **Lundi est possible avant restriction. Le mardi reste sans solution complète. Aucun changement dans le planning de production.** | R-B · `v2/personal` | `l0/…/sechs-versuche.test.js` (3)<br>`personal/…/fragen.test.js` (2)<br>`szenario/…/aenderung-1219.test.js` (1)<br>`szenario/…/szenario.test.js` (1)<br>`ziel/…/ziel.test.js` (2) | 9/9 | 9/9 | vert |  |
| R42 | 18.4 | Une personne, cinq nuits requises. Une réservation valide d’une nuit, puis un séjour se terminant à l’arrivée. → **1 nuit couverte sur 5 dans le premier cas. Aucune contribution du séjour antérieur.** | R-C · `v2/ressourcen` | `dossier/…/lesen.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (2)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 15/15 | 15/15 | vert |  |
| R43 | 18.4 | Deux occupants utilisent le même lit à la même date. Ajouter une autre réservation annulée et une chambre sans répartition nominative. → **Aucun lit attribué deux fois. L’annulation est exclue. Capacité disponible et affectation prouvée sont distinguées.** | R-C · `v2/ressourcen` | `dossier/…/lesen.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 14/14 | 14/14 | vert |  |
| R44 | 18.4 | Une vacation de 8 h et deux causes complètes, puis deux remontées identiques du logement seul. → **Toujours 8 h distinctes. Respectivement 2 et 1 causes. Dans le premier cas, en lever une ne libère aucune heure.** | R-A · `v2/l0` | `dossier/…/segmente.test.js` (2)<br>`l0/…/sechs-versuche.test.js` (4) | 6/6 | 6/6 | vert |  |
| R45 | 18.4 | Poste fractionnable, motifs de 22 h à 2 h et de 0 h à 6 h. Lever le premier. Rejouer avec poste indivisible. → **8 h menacées initialement. Deux heures rétablies si fractionnable, aucune heure de service prêt si indivisible.** | R-A · `v2/l0` | `dossier/…/segmente.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (4) | 5/5 | 5/5 | vert |  |
| R46 | 18.4 | Charger les six semaines du chapitre 15, puis inverser l’ordre de réception. → **Les 4 paires S2–S5 donnent −1 dans les deux ordres. Aucun signal positif ni adaptation automatique.** | R-A · `v2/l0` | `gedaechtnis/…/wochen-q6.test.js` (1)<br>`l0/…/sechs-versuche.test.js` (3) | 4/4 | 4/4 | vert |  |
| R47 | 18.4 | Injecter un zéro mesuré, une absence, trois paires seulement, une série constante et deux semaines de même numéro sur deux années. → **Zéro conservé, absence exclue après rapprochement, année respectée. Les séries trop courtes ou constantes demeurent non interprétables.** | R-A · `v2/l0` | `gedaechtnis/…/wochen-q6.test.js` (7)<br>`l0/…/sechs-versuche.test.js` (3) | 10/10 | 10/10 | vert |  |
| R48 | 18.4 | Deux lignes distinctes de 2 radios pour la même nuit, stock 2. Comparer à la retransmission de la même ligne avec son identifiant. → **Deux demandes donnent un manque de 2. Une retransmission technique donne un besoin de 2 et aucun manque.** | R-C · `v2/ressourcen` | `l0/…/sechs-versuche.test.js` (4)<br>`recette/…/recette.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 12/12 | 12/12 | vert |  |
| R49 | 18.4 | Déplacer une demande au lendemain sur un autre site en faisant varier restitution, contrôle et durée du transfert. → **Réutilisation admise seulement si les unités sont en état et livrables à temps.** | R-C · `v2/ressourcen` | `recette/…/recette.test.js` (1)<br>`ressourcen/…/r-c-ressourcen.test.js` (7) | 8/8 | 8/8 | vert |  |
| R50 | 18.4 | Dossier vérifié, titre expiré sans remplacement, preuve non lue, contrôle en attente. Tester les deux valeurs de la clé de couverture. → **Sous correctif, admissibilité liée à la preuve, exclusion justifiée ou incertitude explicite. Les différences historiques sont tracées. Aucun candidat incertain ne rend un dossier prêt.** | R-B · `v2/personal` | `recette/…/rejeu-1218.test.js` (1) | 1/1 | 1/1 | vert |  |
| R51 | 18.4 | Rejouer 280,5 h planifiées et 211,5 h confirmées, exécution estimée à zéro, deux étapes sans mesure. → **69 h à examiner, 75,4 % de confirmation. Annulations retrouvables. Aucune perte définitive induite.** | R-A · `v2/l0` | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1)<br>`zeit/…/zeit.test.js` (1) | 5/5 | 5/5 | vert |  |
| R52 | 18.4 | Ouvrir *Lage* sur le lundi et *Ziele* du 7 au 15. Aligner les fenêtres puis rétablir les filtres. → **Dates, base et dernier maillon visibles. Les deux pourcentages initiaux restent expliqués. Le recalcul repose sur les mêmes vacations.** | R-A · `v2/l0` | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1) | 4/4 | 4/4 | vert |  |
| R53 | 18.4 | 43 journées renseignées sur 176, dont la journée en cours. Aucune tâche personnelle due et 356 points partagés. → **24 % arrondis et 133 journées ouvertes. Distinguer celles déjà dues. La file commune reste indépendante de la conclusion personnelle.** | R-A · `v2/l0` | `ansicht/libellen/…/libellen-1218.test.jsx` (2)<br>`recette/…/rejeu-1218.test.js` (1) | 3/3 | 3/3 | vert |  |
| R54 | 18.4 | Sept justificatifs sans montant puis un justificatif réellement à zéro et un avec prix connu. → **Le total initial reste inconnu. Ensuite le sous-total connu, les zéros réels et les montants manquants sont identifiables.** | R-A · `v2/l0` | `ansicht/libellen/…/libellen-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1) | 4/4 | 4/4 | vert |  |
| R55 | 18.4 | Comparer un planning non lu, une semaine lue vide et une prévision sans semaine close. Puis injecter les valeurs 100, 96, 90 et 82 du chapitre 13. → **Aucun zéro fictif. Les écarts de −4, −10 et −18 h sont étiquetés selon la cible et ne sont jamais additionnés.** | R-A · `v2/l0` | `ansicht/lage/…/lage-voll-1218.test.jsx` (3)<br>`l0/…/messung.test.js` (1)<br>`zeit/…/zeit.test.js` (1) | 5/5 | 5/5 | vert |  |
| R56 | 18.4 | Niveau 4 avec la configuration 661/104 et aucune opération du jour. Relancer ensuite deux fois le même cas encore ouvert. → **765 entrées de catalogue, zéro exécution initiale. Deux relances attestées, un dossier, zéro clôture.** | T-D · `v2/autonomie` | `ausfuehrung/…/wirkung.test.js` (1)<br>`autonomie/…/zulaessigkeit.test.js` (2)<br>`dossier/…/entscheidung.test.js` (1)<br>`gedaechtnis/…/beweis.test.js` (3) | 7/7 | 7/7 | vert |  |
| R57 | 18.4 | Échange accepté, encore absent du plan. Modifier le plan avant l’inscription par le responsable. → **Statut « accepté · à inscrire », conflit relu et nouvelle vérification. La clôture attend l’écriture confirmée.** | T-A · `v2/dossier` | `ausfuehrung/…/wirkung.test.js` (1) | 1/1 | 1/1 | vert |  |
| R58 | 18.4 | Propositions de covoiturage du lendemain sans ouverture de la vue, puis ouverture, changement du conducteur et nouvelle ouverture. → **Dernière analyse et déclencheur indiqués. Recalcul après changement malgré le même site et la même date. Aucune confirmation déduite de la proposition.** | T-D · `v2/autonomie` | `ausfuehrung/…/wirkung.test.js` (1) | 1/1 | 1/1 | vert |  |
| R59 | 18.4 | Tester en environnement isolé les niveaux 1 à 5 avec une ancienne annonce Lexoffice de plus de 72 h, une réactivation de clé et un geste de paie. → **Aucune transmission automatique des justificatifs carburant. Paie humaine. Le niveau 5 indisponible ne peut être forcé par la variante.** | T-D · `v2/autonomie` | `ausfuehrung/…/tore.test.js` (5)<br>`autonomie/…/zulaessigkeit.test.js` (5) | 10/10 | 10/10 | vert | Environnement isolé simulé en mémoire ; aucune transmission réelle tentée. |
| R60 | 18.4 | Après location, lit à 70 €, plafond à 470 €. Comparer annulation gratuite et 90 € dus. → **P1 à 480 €, dépassement 10 €, hausse 15 €. Repli à 320 € ou 410 €. Surcoût de poursuite de 160 € ou 70 €. Nouvelle validation et aucune double location.** | T-B · `v2/ziel` | `dossier/…/entscheidung.test.js` (1)<br>`resilienz/…/betten-kosten.test.js` (1)<br>`ziel/…/ziel.test.js` (7) | 9/9 | 9/9 | vert |  |

## Première tranche (§17.2) — moteur de la question « deux chantiers, un agent »

| Test | UTC | Berlin |
|---|---|---|
| personal/…/fragen.test.js — R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? » › simultané : chaque site seul est faisable avec S1, ensemble un SI manque et toute une équipe tombe | vert | vert |
| personal/…/fragen.test.js — R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? » › ordre des sites inversé : même réponse | vert | vert |
| personal/…/fragen.test.js — R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? » › B le lendemain soir (repos suffisant) : oui, S1 travaille sur les deux | vert | vert |
| personal/…/fragen.test.js — R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? » › dimanche soir → lundi : même règle qu'en semaine (R04) | vert | vert |
| personal/…/fragen.test.js — R-B · ch. 17.2 — « Können sich diese zwei Baustellen diesen Mitarbeiter teilen … ? » › source obligatoire interrompue : jamais « ja », au mieux sous réserve | vert | vert |
| personal/…/fragen.test.js — R-B · renfort fictif sur copie (17.2 ④) › ajoute E-A, recalcule et dit exactement ce qui est résolu ; l'entrée reste intacte | vert | vert |
| personal/…/fragen.test.js — R-B · renfort fictif sur copie (17.2 ④) › un renfort inutile ne résout rien et le dit | vert | vert |
| recette/…/r34-ecrans-chromium.test.js — §17.2 · première tranche de bout en bout sur les écrans › §17.2 · étapes 1–5 : besoin, candidats, conséquence commune, poste manquant, renfort fictif ; même identifiant Lage / Wochenplan / Dossier | vert | **failed** |
| recette/…/r34-ecrans-chromium.test.js — §17.2 · première tranche de bout en bout sur les écrans › §17.2 · étapes 6–7 : sans renfort, sites inversés, dimanche soir, source coupée ; personne n'est prévenu, aucune affectation réelle | vert | vert |
| recette/…/r34-ecrans-chromium.test.js — §17.2 · première tranche de bout en bout sur les écrans › §17.2 · étape 7 (source) : le calcul de la tranche ne touche ni réseau, ni stockage, ni base, ni paquet | vert | vert |
| recette/…/r34-ecrans-chromium.test.js — §17.2 · première tranche de bout en bout sur les écrans › §17.2 · contre-épreuve : les espions voient bien une écriture quand il y en a une | vert | vert |

Moteur : personal/…/fragen.test.js. Écrans réels : recette/…/r34-ecrans-chromium.test.js — étape 5 (même identifiant sur Lage, Wochenplan et Dossier ; le comparateur de la tranche est le tableau « einzeln / zusammen » du Dossier) et étape 7 (espions sur toutes les portes d'écriture du navigateur et sur le réseau : aucune). Les écrans Vergleich et Krise montrent le monde du ch. 09 (autres engagements) : leurs pastilles ne portent pas d'identifiant de la tranche.

## Preuves par livraison (§18.5)

| Périmètre | Cas | Verts | Pièces à joindre |
|---|---|---|---|
| L0 | R01, R04, R06, R07, R10, R26, R27, R44, R45, R46, R47, R50, R51, R52, R53, R54, R55 | 17/17 | Fiktive Daten · Ergebnis vor und nach der Korrektur · Datumspaare und Ausschlussregeln |
| L1+L2 | R01, R02, R03, R04, R05, R06, R07, R08, R09, R10, R11, R12, R13, R14, R16, R37, R38, R39, R40, R41, R42, R43, R44, R45, R48, R49, R50 | 27/27 | Zuteilungen · Konflikte · verbrauchte Kapazitäten · Ablehnungsgründe · Versuche mit den betroffenen Schlüsseln |
| L3 | R20, R26, R27, R28, R29, R30, R34, R51, R52, R53, R54, R55 | 12/12 | Wege je Rolle · Aufnahmen in mehreren Breiten · Lade-, Fehler- und Rückkehrzustände |
| L4+L5 | R10, R11, R12, R13, R14, R15, R19, R36, R40, R41, R42, R43, R60 | 13/13 | Referenzzustand · Grenzkosten · Mandat · Fristen · Verschlechterung nach Entzug |
| L6 | R20, R21, R22, R23, R24, R25, R31, R32, R46, R47, R54, R55, R56 | 13/13 | Verlauf vor und nach Korrektur · Ausführung · Ergebnisberechnung · Datenschutz |
| L7 | R15, R16, R17, R18, R19, R20, R21, R22, R23, R29, R30, R31, R32, R33, R34, R35, R56, R57, R58, R59, R60 | 20/21 | Antworten der Fachmodule · Rechteprüfung · keine Doppelten · Wiederaufnahme · Nachweis der Abschaltung |

## Fichiers de test lus (41)

- `src/modules/v2/ansicht/lage/__tests__/lage-voll-1218.test.jsx`
- `src/modules/v2/ansicht/libellen/__tests__/libellen-1218.test.jsx`
- `src/modules/v2/audit1820/__tests__/audit-18-20.test.js`
- `src/modules/v2/ausfuehrung/__tests__/ausfuehren.test.js`
- `src/modules/v2/ausfuehrung/__tests__/tore.test.js`
- `src/modules/v2/ausfuehrung/__tests__/wirkung.test.js`
- `src/modules/v2/autonomie/__tests__/zulaessigkeit.test.js`
- `src/modules/v2/dossier/__tests__/dossier.test.js`
- `src/modules/v2/dossier/__tests__/entscheidung.test.js`
- `src/modules/v2/dossier/__tests__/lesen.test.js`
- `src/modules/v2/dossier/__tests__/segmente.test.js`
- `src/modules/v2/gedaechtnis/__tests__/beweis.test.js`
- `src/modules/v2/gedaechtnis/__tests__/wochen-q6.test.js`
- `src/modules/v2/kern/__tests__/kern.test.js`
- `src/modules/v2/l0/__tests__/messung.test.js`
- `src/modules/v2/l0/__tests__/sechs-versuche.test.js`
- `src/modules/v2/personal/__tests__/fragen.test.js`
- `src/modules/v2/personal/__tests__/motor.test.js`
- `src/modules/v2/propagation/__tests__/ereignisse-r10-pglite.test.js`
- `src/modules/v2/propagation/__tests__/ereignisse-r10.test.js`
- `src/modules/v2/recette/__tests__/r30-relais-1218.test.js`
- `src/modules/v2/recette/__tests__/r33-recette-pglite.test.js`
- `src/modules/v2/recette/__tests__/r34-ecrans-chromium.test.js`
- `src/modules/v2/recette/__tests__/r34-maquette-browser.test.js`
- `src/modules/v2/recette/__tests__/r7-staging-szenarien-pglite.test.js`
- `src/modules/v2/recette/__tests__/recette.test.js`
- `src/modules/v2/recette/__tests__/registre-recette-1218.test.js`
- `src/modules/v2/recette/__tests__/rejeu-1218.test.js`
- `src/modules/v2/recette/__tests__/terrain-recette-1218-chromium.test.js`
- `src/modules/v2/resilienz/__tests__/betten-kosten.test.js`
- `src/modules/v2/resilienz/__tests__/buero.test.js`
- `src/modules/v2/resilienz/__tests__/letzterMoment.test.js`
- `src/modules/v2/resilienz/__tests__/ruptur.test.js`
- `src/modules/v2/resilienz/__tests__/stoerung09.test.js`
- `src/modules/v2/ressourcen/__tests__/c2-ressourcen-1219.test.js`
- `src/modules/v2/ressourcen/__tests__/r-c-ressourcen.test.js`
- `src/modules/v2/szenario/__tests__/aenderung-1219.test.js`
- `src/modules/v2/szenario/__tests__/szenario.test.js`
- `src/modules/v2/zeit/__tests__/zeit.test.js`
- `src/modules/v2/ziel/__tests__/ziel.test.js`
- `src/modules/zwillingZustand/__tests__/hf1-zeile11-echtzeit-1213.test.js`
