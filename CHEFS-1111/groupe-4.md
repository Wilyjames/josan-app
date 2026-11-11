# Groupe 4 (Audit/Revue 35–50) — relevé 00:06:28 UTC (10.11→11.11)
**WAGON PRÊT : a/wagon-4-2-1111 @e927f577 — branches : a/rev-zeitbefund-1111 @57b0ae46c0 (audit @edef9f4f1d inclus) — migrations : aucune — 1283/1283 verts, build 0 (133 fichiers)** · Rouges ouverts : 1 (sante-prod/s1-waechter-uhr-ticken, hors groupe, routé Lot H) · WAGON 4.1 PAS PRÊT (refonte dans Revue 49 : rev-components ≥ d535b80c4b, rev-papierkorb @7a4d091, rev-rechte @7e58a53cec, rev-stammdaten @fb9cf899e1, rev-smart @4d4edb4564 ; en cours de bancs) · retenues : rev-verlauf @3804f57b8e (rouge SQL existant), rev-statistik @169bc9cabe (base a/statistik-1011), rev-unterkunft @948f75ba94 (audit 46 pas fini) · PENDING : Correctifs verwaltung · CHEF 4 EN RELÈVE (contexte plein)
<!--LIVE-->
**État vivant 00:06:28 UTC** — RUNNING 6 · IDLE 14 · PENDING 2 · ARCHIVED 10

| fenêtre | id | état | activité |
|---|---|---|---|
| Audit 35 — papierkorb | …xPRQ4Q | ARCHIVED/COMPLETED |  |
| Audit 36 — pflichten | …ZT6BP5 | ARCHIVED/COMPLETED |  |
| Audit 37 — phasec | …zbvJNs | ARCHIVED/COMPLETED |  |
| Audit 38 — projekte | …mdDuha | IDLE/BLOCKED |  |
| Audit 39 — pwa | …zm1UEB | ARCHIVED/COMPLETED |  |
| Audit 40 — rechte | …mv928P | ARCHIVED/COMPLETED |  |
| Audit 41 — smart | …ESwgZM | ARCHIVED/COMPLETED |  |
| Audit 42 — stammdaten | …nncrAX | ARCHIVED/COMPLETED |  |
| Audit 43 — statistik | …ZJgdnY | IDLE/COMPLETED |  |
| Audit 44 — todo | …AC6bXL | ARCHIVED/COMPLETED |  |
| Audit 45 — tutorial | …ahNe5F | RUNNING/WORKING | tutorial audit: fixing keyboard focus/Esc, pushing after tests |
| Audit 46 — unterkunft | …vXEkq2 | RUNNING/WORKING | unterkunft audit: 5/6 test runs green; reading lauf4/liens |
| Audit 47 — verlauf | …xUQrtz | ARCHIVED/COMPLETED |  |
| Audit 48 — zeitbefund | …MNPF54 | IDLE/BLOCKED |  |
| Audit 49 — src/components | …gpzLvD | ARCHIVED/COMPLETED |  |
| Audit 50 — src/lib (dates, nom | …FeVeif | IDLE/BLOCKED |  |
| Revue 35 — papierkorb | …oMbSum | IDLE/COMPLETED |  |
| Revue 36 — pflichten | …2YXchB | PENDING/WORKING |  |
| Revue 37 — phasec | …Geowki | IDLE/REVIEW_READY |  |
| Revue 38 — projekte | …xmcsSE | RUNNING/WORKING | Reading audit diff part 1 |
| Revue 39 — pwa | …o31WX8 | PENDING/WORKING |  |
| Revue 40 — rechte | …NzaPfu | IDLE/COMPLETED |  |
| Revue 41 — smart | …XF4jPP | IDLE/COMPLETED |  |
| Revue 42 — stammdaten | …jZikBG | IDLE/COMPLETED |  |
| Revue 43 — statistik | …DyEEoz | IDLE/COMPLETED |  |
| Revue 44 — todo | …DTpNCp | IDLE/REVIEW_READY |  |
| Revue 45 — tutorial | …zcJ17c | IDLE/REVIEW_READY |  |
| Revue 46 — unterkunft | …SGLJZa | RUNNING/WORKING | REVUE 46: new test green; checking it failed before fix |
| Revue 47 — verlauf | …SWKfnH | IDLE/COMPLETED |  |
| Revue 48 — zeitbefund | …ZWaVAB | IDLE/COMPLETED |  |
| Revue 49 — components | …MWeTHw | RUNNING/WORKING | Papierkorb green; replaying smart+components batch on wagon |
| Revue 50 — lib | …ybshHB | RUNNING/WORKING | revue lib : bancs en cours, enquête hotfix-0611 rouge chez moi |
<!--/LIVE-->
Compte : 8 audits FINIS (35–42) · 2 revues rendues sans audit (48, 49 — relancées pour finir) · 22 fenêtres RELANCÉES à 23:05–23:15Z (étaient PENDING) · 0 échec · 1 fenêtre créée (Correctifs verwaltung)

**CAUSE des 22 PENDING** : « Sandbox allocation failed — rate_limited » à la création. Un `send_message` relance la provision (vérifié sur Audit 43 : démarré à 23:03Z). Toutes relancées par message ; à confirmer au passage 3.

| Titre | Session | Branche | Tête | État | Résumé | Prochaine étape donnée |
|---|---|---|---|---|---|---|
| Audit 35 papierkorb | …xPRQ4Q | a/mod-papierkorb-1111 | b38d4d219b | FINI | 6 fautes corrigées, 385 verts | — |
| Audit 36 pflichten | …ZT6BP5 | a/mod-pflichten-1111 | 4e0a869ddf | FINI | 7 corrigées, 322 verts | — |
| Audit 37 phasec | …zbvJNs | a/mod-phasec-1111 | 45cd7a6348 | FINI | 4 corrigées, 176+486 verts | — |
| Audit 38 projekte | …mdDuha | a/mod-projekte-1111 | 0fa8e7db94 | FINI | 14 corrigées, 780+1434 verts | — |
| Audit 39 pwa | …zm1UEB | a/mod-pwa-1111 | a2b11c00a6 | FINI | 3 corrigées, 299 verts | — |
| Audit 40 rechte | …mv928P | a/mod-rechte-1111 | d021292ad0 | FINI | 6 corrigées, aucun droit touché | — |
| Audit 41 smart | …ESwgZM | a/mod-smart-1111 | cebef969a0 | FINI | 7 corrigées, 1406 verts | — |
| Audit 42 stammdaten | …nncrAX | a/mod-stammdaten-1111 | 50483a8a9b | FINI | 5 corrigées, 446 verts | — |
| Audits 43–50 (statistik, todo, tutorial, unterkunft, verlauf, zeitbefund, components, lib) | voir passage 1 | — | — | RELANCÉES 23:05Z | n'avaient jamais démarré | relance + WIP + avenant 2 ; Audit 50 a reçu 6 fautes lib (L1–L6) |
| Revues 35–42 | voir passage 1 | — | — | RELANCÉES 23:10Z | n'avaient jamais démarré | « audit fini @tête, fusionne et relis » + avenant 2 + fautes du domaine |
| Revues 43–47, 50 | voir passage 1 | — | — | RELANCÉES 23:13Z | n'avaient jamais démarré | relance + avenant 2 |
| Revue 48 zeitbefund | …ZWaVAB | a/rev-zeitbefund-1111 | 4e514a531f | RENDUE SANS AUDIT → renvoyée | 3 corrections (saisies perdues), 906 verts | corriger ses 3 points mineurs ; attendre l'audit 48 |
| Revue 49 components | …MWeTHw | a/rev-components-1111 | ? | TRAVAILLE | 255 verts ; audit absent | corriger StartWache.jsx:10 ; attendre l'audit 49 |
| Correctifs verwaltung (NEUVE) | session_01UVC4SrAhu7CSRN6AKaWNLd | a/corr-verwaltung-1111 | — | CRÉÉE 23:07Z | faute V1 VerwaltungBereich.jsx:1019 | — |
| Lot C (hors groupe) | session_01UVC4Sr5mVCrQ5vEbVtLXtJ | — | — | fautes C1–C3 envoyées | App.jsx | — |

Non fait : l'avenant 2 n'a pas été renvoyé aux audits 35–42 déjà finis (leurs restes sont confiés aux revues du même domaine, pour ne pas réveiller 8 fenêtres).

## Pour le coordinateur
- Branches d'audit rendues, en attente de revue : mod-papierkorb @b38d4d219b, mod-pflichten @4e0a869ddf, mod-phasec @45cd7a6348, mod-projekte @0fa8e7db94, mod-pwa @a2b11c00a6, mod-rechte @d021292ad0, mod-smart @cebef969a0, mod-stammdaten @50483a8a9b. Aucune migration dans ces 8 branches.
- Prêtes à fondre : aucune (aucune revue n'a encore relu son audit).
- Fautes sans fenêtre propriétaire (à toi) : PK8 src/styles/modulPremium.js:179-184 (tableau Papierkorb 656 px sur téléphone 360 px) ; SQL1 message « chefin » dans rechte_setzen ; I18N 4 phrases projekte sans clé ; SQL2/PK-7 papierkorb_leeren sans archive (décision + migration).

## Fautes (id · trouvée par · domaine · envoyée à · état)
| id | trouvée par | domaine / fichier | envoyée à | état |
|---|---|---|---|---|
| L1 | audit rechte | lib/rechte.js:163 faux échec rechteSetzen | Audit 50 lib | CORRIGÉE (dit par le coordinateur ; hash à relever au rapport) |
| L2 | audit rechte | lib/rechteModule.js:140-147 paires contradictoires | Audit 50 lib | CORRIGÉE (hash à relever) |
| L3 | audit pwa | lib/versionsWache.js:71-73 rechargement sans pastille | Audit 50 lib | CORRIGÉE (hash à relever) |
| L4 | audit phasec | lib/dokument/ablage.js versenden sans coches (+hôte phasec → Revue 37) | Correctifs lib-sous-dossiers (session_01UVC4SsxYTfbxtS63P2CBVB, a/corr-lib-sous-dossiers-1111) ; hôte → Revue 37 | ENVOYÉE 23:19 |
| L5 | audit projekte | lib/befehle.metier.js:246 statut écran vs magasin | Audit 50 lib | CORRIGÉE (hash à relever) |
| L6 | audit pflichten | lib/audit/quellen.js:56-57 fuerFunktionen + id ; lib/pflichten/deckung.js:220 | quellen.js → Correctifs lib-sous-dossiers ; deckung.js → Revue 36 | ENVOYÉE 23:19 |
| PJ1 | audit phasec | projekte/KontrolleVorbereiten.jsx:241 faux « vorbereitet » | Revue 38 | ENVOYÉE 23:14 |
| PJ2 | audit phasec | projekte/logic.js baustellenRegister rebâti (vitesse) | Revue 38 (+C4 lot C) | ENVOYÉE 23:14 |
| PW1 | audit pwa | main.jsx:131 reg.update hors ligne | Revue 39 | ENVOYÉE 23:14 |
| PW2 | audit pwa | public/sw.js repli cache sur 5xx | Revue 39 | ENVOYÉE 23:14 |
| PW3 | audit pwa | scripts/lib/ma-vorrat.mjs non audité ; P2b sans banc | Revue 39 | ENVOYÉE 23:14 |
| PK9 | audit papierkorb | papierkorb/logic.js:33-34 miroir de droit plus strict | Revue 35 | ENVOYÉE 23:14 (décision probable) |
| Z1-3 | revue zeitbefund | abrechnung.js:235, repository.js tageZwischen, Zeiterfassung.jsx minutenZahl sans date | Revue 48 | ENVOYÉE 23:15 |
| CP1 | revue components | StartWache.jsx:10 erreur eslint | Revue 49 | ENVOYÉE 23:15 |
| C1 | audit stammdaten | App.jsx:18750, :17805 setKonten([]) sur échec | Lot C | ENVOYÉE 23:16 |
| C2 | audit stammdaten | App.jsx:2458 état optimiste gardé hors ligne | Lot C | ENVOYÉE 23:16 |
| C3 | audit smart | App.jsx:4516 toISOString au lieu du jour de Berlin | Lot C | ENVOYÉE 23:16 |
| V1 | audit pflichten | verwaltung/VerwaltungBereich.jsx:1019 `|| []` → faux rouge | Correctifs verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd, créée 23:07Z, a/corr-verwaltung-1111) | ENVOYÉE |
| PK8 | audit papierkorb | src/styles/modulPremium.js:179-184 tableau 656 px à 360 px | — pas de fenêtre src/styles | POUR COORDINATEUR |
| SQL1 | audit rechte | migration 20261028030000 rechte_setzen : message « chefin » | — SQL partagé | POUR COORDINATEUR |
| SQL2 | audit papierkorb | papierkorb_leeren : DELETE sans archive ni event_log (PK-7) | — SQL + décision | DÉCISION |
| I18N | audit projekte | 4 phrases neuves sans clé dans les 5 langues | — pas de fenêtre i18n | POUR COORDINATEUR |
| D-lotI | audit pflichten | registre.js:345 pièces médicales, profil sans droit médical | Lot I (non envoyé : décision) | DÉCISION |
| R-S1 | audit+revue verlauf | banc ROUGE `sante-prod/s1-waechter-uhr-ticken-t23-pglite` entre 0 h et 1 h Berlin : migration 20261108120000…sql:60 utilise `current_date` (UTC) → migration neuve `(now() at time zone 'Europe/Berlin')::date` | Lot H (session_01UVC4StFBaXN6EPVrfuhGCG) | ENVOYÉE 23:41 |
| VL-H1..H3 | audit verlauf | `verlauf_seite` côté serveur ne masque que par action (Fixgehalt-Richtigstellung masquée à l'écran seulement) — fichier BEFUNDE-AUSSERHALB.md sur a/mod-verlauf-1111 | — SQL/migration | POUR COORDINATEUR + POUR WILFRID |
| TD-H1..H4 | audit todo | koordination / styles.js — fichier mod-todo-1111-hors-perimetre.md sur a/mod-todo-1111 | Revue 21 koordination | ENVOYÉE 23:27 |
| P001-5 | parcours 001 (confirmée par revue verlauf) | src/lib/verlauf.js:525 (`frischGelesen(EVENTLOG_KEY) &&` à retirer) + src/lib/verlaufTabelle.js:51-58 (`kvJournalOffen` garde en cache « ouvert » après erreur réseau → 403 pour un Mitarbeiter démarré hors ligne) — chemin d'écriture du journal | REFUSÉE par Revue 47 (hors périmètre, motif valable) | POUR COORDINATEUR (lot du chemin d'écriture) |
| SM-H1..H8 | revue smart | App.jsx + maHeute — fichier HORS-PERIMETRE.md sur a/rev-smart-1111 @4d4edb4564 | Lot C + Revue 28 maHeute | ENVOYÉE 23:45 |
| VL-R1 | revue verlauf | `verlaufListeGezielt` ne lit que 14 jours : une correction plus ancienne perd sa marque (REVUE-HORS-PERIMETRE-1111.md sur a/rev-verlauf-1111) | — lib/verlauf (chemin d'écriture) | POUR COORDINATEUR |
| P009-06, P010-4, P010-5 | parcours 009/010 | components | Revue 49 | CORRIGÉE (a/rev-components-1111 @d535b80c4b) |
| Z1-3, P002-3, P062-2/3, P012-2/4, P092-1/2, P015-F4/F9/F10/F11 | parcours + revue | zeitbefund | Revue 48 | CORRIGÉE (a/rev-zeitbefund-1111 @57b0ae46c0, 1281 verts) |
| ZB-ext1 | revue zeitbefund | abwesenheit/logic.js:91 « telefonisch erfasst » pour une absence posée par le bureau | Revue 02 abwesenheit | ENVOYÉE 23:57 |
| ZB-ext2 | revue zeitbefund | durchfuehrung Präsenz-Kontrolle : gardes Beginn=Ende et > 14 h manquantes | Revue 14 durchfuehrung | ENVOYÉE 23:57 |
| C5, C6 | audit zeitbefund | App.jsx:2573 (`istToleranz || 15`), App.jsx:20647 (carte Sakra perdue après minuit) | Lot C | ENVOYÉE 23:57 |
| P091-1 | parcours 091 (relayée à l'audit lib) | planMerge.js / storage.js (chemin d'écriture) — description à venir dans a/mod-lib-1111 | — lot d'écriture | POUR COORDINATEUR |
| P018-D1 | parcours 018 / revue statistik | App.jsx:12616 (ligne prête dans docs/REVUE-1111/rev-statistik.md sur a/rev-statistik-1111) | Lot C | ENVOYÉE 00:08 |
## Tranché (pour information de Wilfrid) — délégation envoyée à 23:20Z, résultats à relever dans les rapports des revues
- papierkorb PK-9, PK-11 (Revue 35) · pflichten D1–D4 (Revue 36) · phasec D1 Échap/pad (Revue 37) · projekte P-15 à P-18 (Revue 38) · pwa D1, D2 (Revue 39) · rechte D2, D3 (Revue 40) · smart D1, D2 (Revue 41) · zeitbefund boîte « Korrektur » (à l'audit 48/components).
## POUR WILFRID (seulement : droit retiré / chose cachée, donnée supprimée, paie, interrupteur ou migration en prod)
- papierkorb PK-7 : la suppression définitive (`papierkorb_leeren`) est un DELETE sans archive ni trace serveur → archiver dans `papierkorb_verfallen` + event_log demande une migration.
- rechte D1 : retirer « Lesen » du choix « Mein Konto » du profil Mitarbeiter (aujourd'hui aller simple : une fois donné, aucun écran ne le reprend).
- stammdaten D1 : exclure les fiches inactives/sorties de la liste « Umhängen » (cache ce qui est visible aujourd'hui).
- verlauf : taux horaires par personne lisibles par le Teamleiter dans le journal global (les masquer = cacher) ; H1/H2/H4 verlauf demandent une migration en prod (verlauf_seite, sante-prod).
- todo D1 : borner « Meine Aufgaben » / « Zuweisen » par Abteilung (cacherait ce qu'un profil Dispo voit).
- zeitbefund : seuil de vraisemblance Ist-Zeit 14 h (provisoire, profils du bureau seulement) — garder ? étendre au Sakra/Mitarbeiter ? ; D1 aligner la porte sur l'écran pour le nom d'équipe sans casse (élargit légèrement une garde de droits) ; D3 empêcher le Sakra d'effacer la qualification de l'Einsatzleitung en reposant « noch offen ».
- statistik (Revue 43 @169bc9cabe) : interrupteur de la cloche « Befund » (audit point 31) ; position non datée du Sammler (audit H1).
- SQL1 : message de `rechte_setzen` qui dit « chefin » au lieu de « Geschäftsführung » (migration).

## Journal des passages
- p3 23:13 : Audits 43–50 RUNNING. Revue 49 a poussé a/rev-components-1111 @03f867b0ca (H1,H2 corrigés, H3 refusé « pas une faute », 303 verts), attend l'audit 49. Revues 35–38 relancées (2e fois) ; 39–47, 50 à la vague suivante. Correctifs verwaltung : à vérifier.
- p4 23:19 : Créé « Correctifs lib-sous-dossiers » session_01UVC4SsxYTfbxtS63P2CBVB (L4, L6 quellen). Audit lib : L1,L2,L3,L5 corrigées. Parcours 071 P071-1…4 (smart startTag.js) : attendus chez Revue 41 par le chef du parcours. Avenant 7 appliqué désormais (« Ne réponds pas par message »).
- p5 23:22 : Délégation des décisions (avenant 8) envoyée aux Revues 35–42 et Audits 43–50. Revue 48 @4e514a531f : message Z1-3 pas encore traité (à revoir). Prochaine étape de chacune : audits 43–50 → rapport final ; revues → fusionner l'audit (têtes données) ; 48/49 → attendent audits 48/49.
- 23:27 : Audit 44 todo FINI @27e991b00e (13 fautes corrigées ; D1 POUR WILFRID : borner « Meine Aufgaben »/Zuweisen par Abteilung cacherait ce qu'un profil voit ; H1–H4 koordination/styles.js décrites dans src/modules/todo/__tests__/mod-todo-1111-hors-perimetre.md → envoyées à Revue 21 koordination). Revue 44 prévenue (encore PENDING). Les Revues « IDLE/REVIEW_READY » sans activité = machine en cours de démarrage (hook git fetch --unshallow).
- 23:33 : Revue 49 components FINIE @0f8c5ce5b9 (audit mod 1–10 fusionné, bancs 0, eslint 0, P062-5 et P014-5 corrigées ; CP1 StartWache à confirmer). WAGON 4.1 demandé DANS la fenêtre Revue 49 (a/wagon-4-1-1111 = coord + a/rev-components-1111 @0f8c5ce5b9), en préparation. Avenant 11 : plus de relance ni de création par moi ; PENDING restants (Revues 36, 37, 38, 39, 44, 45 + Correctifs verwaltung) laissés au relanceur unique. Fautes EN ATTENTE DE MACHINE : V1 (Correctifs verwaltung PENDING).
- 23:36 : REVUES FINIES (audit fusionné et relu, bancs verts, aucune migration) : a/rev-papierkorb-1111 @7a4d091 (PK-9, PK-11 tranchés ; PK-7 et PK-10 POUR WILFRID) · a/rev-rechte-1111 @7e58a53cec (audit @d021292ad0 fusionné, 6 commits BONS ; +4 corrections R1–R4 ; D2, D3 tranchés ; D1 POUR WILFRID ; 252+155 tests exit 0) · a/rev-stammdaten-1111 @fb9cf899e1 (169 verts ; D1 POUR WILFRID). Ajoutées au WAGON 4.1 (préparé dans Revue 49) : components, papierkorb, rechte, stammdaten. Audits 35 et 40 ARCHIVÉS 23:38Z (revue a fusionné leur tête finale).
- 23:39 : Audit 47 verlauf FINI @205c789f98 (V1–V14 corrigés ; 1 décision tranchée : la Richtigstellung de Fixgehalt ne recopie pas le montant). Revue 47 prévenue. 1 ROUGE hors périmètre routé au Lot H. Audit 38 projekte réveillé par un tiers (parcours ?).
- 23:43 : REVUES FINIES : a/rev-smart-1111 @4d4edb4564 (1482 tests + eslint verts ; H1–H8 hors périmètre → Lot C et Revue 28 maHeute) → pour WAGON 4.2 · a/rev-verlauf-1111 @3804f57b8e (audit @205c789f98 fusionné, 4 commits BONS ; 1039 verts ; MAIS banc existant sante-prod/s1 rouge entre 0 h et 1 h Berlin, cause SQL current_date, demande une MIGRATION neuve) → retenue hors wagon tant que le rouge n'a pas de correction ; à toi de dire si elle peut monter (le rouge ne vient pas de la branche).
- 23:45 : Audit 49 components FINI @0a12ec8 (5115 verts) → Revue 49 le fusionnera après le wagon 4.1. Audit 48 zeitbefund @edef9f4f1d demandait confirmation de la délégation : répondu OUI, applique D1–D3 (D3 derrière interrupteur AUS). Revue 46 unterkunft a rendu @948f75ba94 (REV-1, REV-2, P019-F3, P019-F4 corrigées) mais l'audit 46 travaille encore → à renvoyer quand il rend.
- 23:50 : WAGON 4.1 @85c7fd7a5a REFUSÉ par le coordinateur (contient la correction ZahlFeld annulée en 1411cd0469) : demandé à Revue 49 de refondre la tête actuelle de rev-components (≥ d535b80c4b), contrôle is-ancestor 1411cd0469, bancs, build.
- 23:54 : Revue 48 zeitbefund FINIE @57b0ae46c0 (audit @edef9f4f1d fusionné, 10 commits BONS, 1281/1281, manifest 0 écart, aucune migration ; toutes les fautes de parcours du domaine CORRIGÉES ; tranchés : P002-3, P062, P015-F4) → WAGON 4.2 demandé dans sa fenêtre. Revue 43 statistik rendue @ac7636ab4b (verts) avec 4 décisions : renvoyée pour trancher ; ATTENTION sa source est a/statistik-1011 (base à confirmer avant wagon). Hors périmètre routés : Revue 02, Revue 14, Lot C.
- 23:57 : Revue 43 statistik @169bc9cabe (verts ; verdict « Erlös negativ » figé par banc) : 2 décisions POUR WILFRID ; l'audit 43 travaille encore → revue à renvoyer à sa tête finale.
- 00:00 : WAGON 4.2 poussé @e927f577 par Revue 48 : fusion sans conflit, 1283/1283, build OK (133 fichiers), aucune migration. Audit 43 statistik FINI (H6 POUR WILFRID) → Revue 43 renvoyée pour fusionner sa tête. Audit 50 lib a fini son audit, demandait D1–D6 + P091-1 : répondu (trancher D1–D6 ; P091-1 hors périmètre, chemin d'écriture → coordinateur).
- 00:07 : Revue 43 statistik FINIE @169bc9cabe (audit final @60f3ba353f déjà fusionné ; 3234 tests verts) — MAIS sa base est a/statistik-1011, pas coord : ne monte dans un wagon que si le lot a/statistik-1011 est attendu dans le train (à toi de dire). Audit 43 ARCHIVÉ 00:08Z. RELÈVE : le chef 4 rend la main (contexte plein) ; reste à faire par son successeur — (1) lire le rapport du WAGON 4.1 dans la fenêtre Revue 49 (…MWeTHw) : contrôle is-ancestor 1411cd0469, têtes, puis écrire WAGON PRÊT ; (2) quand les audits 45, 46, 48 (D1–D3), 50 rendent leur tête finale : prévenir les revues 45, 46, 48, 50 ; (3) revues 36–39, 44, 45 viennent de démarrer : elles ont déjà reçu têtes d'audit, avenant 2 et délégation ; (4) Correctifs verwaltung (session_01UVC4SrAhu7CSRN6AKaWNLd) encore PENDING ; Correctifs lib-sous-dossiers (session_01UVC4SsxYTfbxtS63P2CBVB) démarrée, rapport à lire (L4, L6) ; (5) relever les réponses de Lot C (C1–C6, SM-H, P018-D1), Lot H (R-S1), Revues 02, 14, 21, 28 ; (6) archiver audits 38 (quand Revue 38 a fusionné), 45, 46, 48, 50 et les revues montées dans un wagon accroché. Outils : chefs/g4tools/passe.py <id du fichier list_sessions> (page after_id=session_01UVC4SsNjyWnaHbxvGHpcBB) met à jour l'état vivant.
