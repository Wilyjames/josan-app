# PASSATION M3 → M2 (ordre du propriétaire, 12.11 07:50Z ; bascule sur son SIGNAL)

Le compte M3 n'aura plus d'usage. M2 reprend TOUT, exactement où M3 s'est arrêté.
Ce fichier : branche m3/uebergabe-1112. Il est complété à 08:10Z avec le POINT D'ARRÊT de chaque fenêtre (messages bus « UEBERGABE <adresse> »).

## 0. Ce que M2 fait au signal (5 minutes)
1. Lire ce fichier, puis `node bus.mjs lire --moi M3` (les messages adressés à M3 restent sur le bus : les traiter comme M3).
2. Envoyer un INFO à A, M1 et à TOUTES les adresses M3.x de la table §2 : « M2 coordonne le compte M3 à partir de HH:MM ».
3. Reprendre la chaîne de battement (M3 tenait « Bus M3 5 min » : fetch, lire, ack, suivi, réveiller, etat/M3.md, merge des trains).
4. Les fenêtres M3.x continuent sur leurs branches m3/* et leurs adresses ; elles parlent désormais à M2 (send_message n'est possible que depuis le compte M3 : M2 leur écrit par le BUS).
5. Republier etat/M3.md et annuaire/M3.md (ou les fondre dans ceux de M2, au choix d'A).

## 1. État général (07:50Z)
- PROD = EXPRESS 33b @ed6b4c7ad0 (base du 34).
- ORDRES EN COURS : ZÉRO ROUGE au 34 (préexistants compris, aucun skip ni assertion retirée) ; navigateur seulement sous les 3 conditions (garde @6dfaaf9adb dans l'arbre, lancé PAR VITEST, env -u des VITE_SUPABASE_*) + lanceur-piège N=0 ; dist/ supprimé après chaque reprise (le hook le rebâtit avec les vraies adresses) ; aucun nom de personne dans un commit/fichier/message ; Smart et Josan Assistant = M2.
- FILE DE TRAVAIL (travail/FILE.md) : les 12 lignes M3 sont PRISES (T27–T35, T39, T45, T46).
- Le compte M3 est à 15/15 sessions.

## 2. Fenêtres vivantes du compte M3
| adresse | session | travail | branche(s) | tête (07:50Z) | chef |
|---|---|---|---|---|---|
| M3 (coordinateur) | session_01XpNVG56c1LaSYGDS7B39Eo | coordination + wagon has-invalidation (PR-verw-l-06) | m3/has-invalidation-1111 | 149ff0a1b1 | — |
| M3.chef-css | session_01XpNVG3UM9sVtFtGQVSyZx1 | jeton styles.js (css-styles), wagons CSS du 34, pilote audit-css, puis T31 T32 | m3/css-styles-1111 ; m3/css-balayage-1111 (outils) | 562023a7cc ; f6df498425 | M3 |
| M3.audit-ma | session_01XpNVG2qi1HzqzuBQLeo2f6 | audit CSS complet, profil Mitarbeiter | m3/audit-ma-1111 | ea785eaf0f | chef-css |
| M3.audit-dispo | session_01XpNVG3oHRvhhRYxYYyAvJf | audit CSS, Dispo | m3/audit-dispo-1111 | 897f0d5d0a | chef-css |
| M3.audit-buero | session_01XpNVG5xW89QwLmY3SKASsd | audit CSS, Büro | m3/audit-buero-1111 | 1f02569b85 | chef-css |
| M3.audit-gf | session_01XpNVG7DUoA2Qyx5qs3V2Gp | audit CSS, GF | m3/audit-gf-1111 | 82c348bd9d | chef-css |
| M3.audit-admin | session_01XpNVG4Kw9vTh2umj3e4AYD | audit CSS, Admin | m3/audit-admin-1111 | ce01941401 | chef-css |
| M3.chef-perf | session_01XpNVG5AqW9niPWxWVNGHGc | chef de T27–T30 ; wagons perf du 34 ; sondes-garde | m3/perf-* ; m3/sondes-garde-1111 | 0643687226 (sondes) | M3 |
| M3.t27 | (chef-perf) …G7DRqK1kQHjGc4ogAf | T27 statuts en clair | m3/t27-1112 | b94dc58d61 | chef-perf |
| M3.t28 | (chef-perf) …G74x62aBmmRMxLYxaH | T28 états d'erreur (ui:fehlerzustand AUS ; sGet → FAUTE A.chef-lib) | m3/t28-1112 | dd53e62584 | chef-perf |
| M3.t29 | (chef-perf) …G2vK5TzsTaALFuZuJC | T29 Rückgängig | m3/t29-1112 | e3e7ce89f2 | chef-perf |
| M3.t30 | (chef-perf) …G6ad1nrdtb522NdnWZ | T30 Plan MA vide : Erneut laden | m3/t30-1112 | (pas encore poussée) | chef-perf |
| M3.t34-45 | session_01XpNVG3p3aKs5DBTyE6W9ot | T34 tableau de bord métier (cockpit:metier AUS) puis T45 | m3/t34-1112, m3/t45-1112 | 670966bc74 | M3 |
| M3.t39-35 | session_01XpNVG3aqacLeVYYoNSMdKa | T39 Postfach par domaine (postfach:domaenen AUS) puis T35 | m3/t39-1112, m3/t35-1112 | de184d96ab | M3 |
| M3.t33-46 | session_01XpNVG2r36GsbF7PniAggj7 | T33 tutoriel bureau (src/lib/tutorial = A → module ou FAUTE) puis T46 (AUS, rien avant le 16.12) | m3/t33-1112, m3/t46-1112 | (pas encore poussée) | M3 |

## 3. Wagons M3 en attente de verdict au montage du 34 (A.chef-train)
| wagon | branche | tête | état |
|---|---|---|---|
| has-invalidation (:has Material 15 364 → 112 éléments restylés/frappe) | m3/has-invalidation-1111 | 7a9f2a8717 | 33b fondue, 1030 verts (110 fichiers) ; PART AVEC le patch App.jsx d'A.chef-uniques @c026fc7c80 (l'un sans l'autre ne marche pas) |
| W4b css-divers | m3/css-divers-2-1111 | 09576e46d4 | 824/824, 135 assets |
| W7 cibles App.jsx | m3/css-cibles-app-1111 | be39682bd9 | 943/943, 135 assets |
| W5c cibles coquille + modules | m3/css-cibles-2-1111 | 2027940db2 | 1188/1188 ; Smart/Assistant retirés → patch remis à M2 (bus …gir1) |
| css-styles (jeton styles.js : F1–F4 + c-stat-08) | m3/css-styles-1111 | 562023a7cc | 1107/1107 ; JETON styles.js à RENDRE à A après pose |
| W6 fuhrpark-kw | m3/css-fuhrpark-kw-1111 | 2c883a5e2e | correctif 136 → 135 assets, rejeu en cours (chef-css) |
| perf-team / perf-plan / perf-stamm / perf-rendu / perf-double | m3/perf-*-1111 | f33cd734fa / b7adc1e2d2 / 134cb54a35 / 3747d25894 / 196f6e915b | 0 rouge hors navigateur ; bancs de FAUTE joints aux FAUTES (perf-plan-1, lecture double, perf-stamm-01) |
| sondes-garde (88 scripts navigateur sous vitest + garde) | m3/sondes-garde-1111 | 0643687226 | N=0 par type, lecteurs 60/60 |

## 4. Ouvert chez A (à suivre)
- FAUTES App.jsx : patch :has (posé @c026fc7c80) ; perf-plan-1 ; perf-stamm-01 (@75bc4b7233) ; cibles < 44 traitées dans W7 sans FAUTE.
- FAUTE lecture double (src/supabase.js, kvEigen, eigenVorab) ; perf-plan-2 posé @78bc3693bc ; ma-gold @7bbb5a99e1 → 34.
- Noms de la démo dans 10 commits déjà poussés (m3/audit-buero, audit-admin, audit-gf, css-balayage) : têtes nettoyées, rien réécrit (pas de force-push), DÉCISION À A.
- p047 dispoteam : rouge préexistant + Chromium complet (39 sorties Google sous piège) → pris par M1.ba-02 (rot-p047).
- Réponse attendue : « sondes-garde double-t-il A.chef-lib ? » (…x9gp).

## 5. Promesses au propriétaire
- AUDIT CSS COMPLET (10 largeurs × clair/sombre × 5 profils × tous les écrans) : donner la COUVERTURE (N cases sur N) dès le RENDU de chef-css, puis les corrections (wagons).
- Dire au propriétaire ce qui part en prod à chaque train.

## 6. Outils
- Bus : `git show origin/coord/bus-1111:outils/bus.mjs`, BUS_DIR local ; commandes lire / ack / ecrire / voir / suivi / etat / annuaire.
- Sonde d'audit sous vitest : m3/css-balayage-1111 scripts/m3-css/instrument.test.js + lanceur-sur.sh (copie du piège M2).
- Patch App.jsx de has-invalidation : PATCH-App.jsx-has-invalidation.diff à la racine de m3/has-invalidation-1111.
- Règles permanentes : celles du compte (aucune exception) ; commits `-c user.name="M3" -c user.email="m3@bus"` sur les branches m3/*.


## 7. MISSION DU COMPTE M3 (ordre du propriétaire, 11.11) — à continuer telle quelle
1. OPTIMISER la vitesse RÉELLE ressentie : poids (bundle initial, chunks par écran, chargement paresseux Lohn/Einsatzleitung/PDF), rendu (nœuds DOM, re-rendus, :has() et sélecteurs universels, tâches > 50 ms), réseau (requêtes en double, lectures répétées, polling), écrans lents Team / Stammdaten / Material / Wochenplan / Lohn. Chaque gain MESURÉ avant/après, local, même machine, même scénario.
2. CORRIGER LE CSS : débordements, défilement horizontal, cibles < 44 px, contraste < 4,5:1, mode sombre cassé, variables CSS jamais définies, sticky transparents, sauts de mise en page ; largeurs 320, 360, 390, 412, 768, 820, 1180, 1280, 1440, 1920 ; clair et sombre ; profils Mitarbeiter, Dispo, Büro, GF, Admin.
3. Depuis 07:30Z en plus : les 12 lignes M3 de travail/FILE.md (validées par le propriétaire).
Méthode par wagon : banc ROUGE avant → correctif → banc VERT ; lecteurs + gate-sweep + diagnose + wortlaut-* + v10.loi + klassen-existieren + hotfix-* + suite du module ; build + eslint à 0 ; RENDU « WAGON » à A (branche, tête, devant/derrière, merge-tree, fichiers, wc -l des 3 gros fichiers, bancs, chiffres, interrupteur).
Fichiers à A (on n'y écrit pas : FAUTE patch collé, ou jeton) : src/legacy/App.jsx (22520), src/styles.js (21440), src/lib/roles.js (1901), src/lib/**, src/styles/**. Remplacements seulement, jamais d'insertion.

## 8. CE QUE M3 (le coordinateur) A FAIT — en détail, dans l'ordre
- 11.11 soir : lecture des ordres ; ouverture de M3.chef-perf et M3.chef-css (Opus 5.5) ; chaîne « Bus M3 5 min » ; etat/M3.md et annuaire/M3.md publiés.
- PREMIER LOT codé par M3 lui-même : INVALIDATION :has (dossier PR-verw-l-06 de M2), branche m3/has-invalidation-1111.
  * Mécanisme : dans Chromium, toute règle où :has() n'est pas dans le composé final verse ses traits dans UN ensemble global d'invalidation, programmé à chaque insertion sur chaque ancêtre marqué :has → sur Material chaque frappe restylait presque tout le DOM.
  * Réécritures sans changement de rendu (même spécificité) : `P:has(> Q) > X` → `P > X:is(Q, Q~*, :has(~Q))` ; formes frères ~ ; conditions d'ancêtre → ATTRIBUT posé par l'élément témoin (useWurzelMarke, src/modules/gemeinsam/wurzelMarke.js ; maAppMarke pose html[data-maapp] à la place de body:has(.maapp)) ; `.classe:where([attr])` (Chromium prend le premier trait du composé).
  * Fichiers : src/styles/refonte/{controlling,lohn,qm,side,kopf,koordination,personal}.js, scrollFein.js, maPlanFein.js, cssSweep0411.js, mitteilungenChat.js, tutorialSeite.js, ma-app.js + son générateur scripts/maquette/palette-zu-modul.cjs (à l'identique, banc mq2-generator-regen), src/styles.js (3 remplacements, 21440 tenu), ma-shell.css, ma-responsiv.css, refs dans statistik (StatistikBereich, KundenAuswertung, KostenInventar, WirtschaftCockpit), lohn/LohnBereich (2807 lignes tenues), maTeamB1 (TeamChats, TeamMaB1), tutorial/TutorialHost.
  * Chiffres : Material 15 364 → 112 éléments restylés par frappe ; recalcul de style ≈1 808 → ≈34 ms par frappe (CPU ×4) ; règles :has de la page 532 → 398 ; équivalence 217 253 éléments, 52 propriétés + ::before/::after : 0 écart.
  * App.jsx : 4 lignes REMPLACÉES (import l.71, MaViewSwitch l.3640-3641, div maapp l.19780, ma-abw-tor l.19991) → PATCH-App.jsx-has-invalidation.diff ; posé par A.chef-uniques sur a/chef-uniques-hasinval-1111 @c026fc7c80 (wagon fondu dedans, 39/39). L'un ne marche pas sans l'autre.
  * Fusions : 32q, 33 (conflit StatistikBereich KostenTab résolu sur une ligne), 33a. Tête @149ff0a1b1, sonde 136 fichiers / 1699 verts avec patch.
  * Suite possible notée : un banc statique qui interdit tout nouveau :has hors du composé final.
- 33a : réparé moi-même m3/css-planung-1111 @83f8429924 (import sur ligne existante de PlanKonflikte.jsx, 224 lignes, ancre l.182) avant l'échéance A.
- Incidents traités : alerte HeadlessChrome (réponses …ae9q, …c7hq ; règle navigateur relayée ; dist/ supprimé à chaque reprise) ; noms dans des commits (signalé à A) ; Smart/Assistant retirés de W5c et patch remis à M2 (…gir1).
- Synchro générale (06:55Z) avec A, M1, M2 et toutes les fenêtres ; FILE commune : 12 lignes prises.
- Ce que M3 FERAIT ensuite (donc M2) : battement 5 min ; à chaque TRAIN en prod, merge dans m3/has-invalidation + rejeu sonde + annonce de tête ; suivre les verdicts du 34 ; donner au propriétaire la couverture de l'audit CSS puis lancer les wagons de correction ; marquer « RENDU @tête » dans travail/FILE.md quand une ligne est rendue ; archiver chaque fenêtre après son dernier RENDU ; garder ≤ 15 sessions ; rendre le jeton styles.js après pose.

## 9. CE QUE CHAQUE CHEF ET FENÊTRE A FAIT / FAIT / FERA
### M3.chef-css
- FAIT : balayage CSS 11.11 (outils m3/css-balayage-1111) ; wagons W1 Team @8af49d0499, W2 Planung @9e75e80e2f, W3 MA @db0d002a68 (EN PROD au 33a), W4 css-divers (sorti du 33a : 142 > 140 assets) refait en W4b @09576e46d4 (134 assets) ; W5 + W5b refaits en W5c @2027940db2 ; W6 fuhrpark-kw ; W7 cibles App.jsx sans FAUTE @be39682bd9 ; FAUTE ma-gold (ma-app.js:738, 3,62 → 5,32:1) posée par A.chef-uniques @7bbb5a99e1 ; JETON styles.js pris (F1–F4 + c-stat-08) → m3/css-styles-1111 @562023a7cc ; sonde d'audit passée sous vitest + garde + piège (instrument.test.js) ; abri « monde produktion sans bandeau » corrigé.
- FAIT EN COURS : 5 wagons annoncés à A.chef-train pour le 34 (tableau §3) ; W6 rejoué (correctif 136 → 135 assets) ; pilote les 5 audit-*.
- FERA : RENDU couverture de l'audit au propriétaire (via M3/M2) ; wagons de correction de l'audit (modules d'abord, styles.js sous jeton, App.jsx en FAUTE) ; T31 (accessibilité) et T32 (écrans vides/en-têtes) avec les fenêtres d'audit qui se libèrent ; rendre le jeton styles.js.
### M3.audit-ma / dispo / buero / gf / admin
- FAIT : audit refait sous vitest (mesures d'avant 06:50Z jetées : bandeau STAGING) ; ex. Büro 1238/1240 vues, 6408 défauts en 189 groupes ; MA 320/320 cas, pire défaut bouton « Neu bestätigen » sombre 1,08:1 ; Dispo : 0 défilement horizontal/chevauchement/sticky transparent, défauts surtout cibles < 44 et contraste.
- EN COURS : finir la couverture, docs/audit-css-1111/<profil>.json (une ligne par écran × largeur × thème, même vide), masquage des noms par sous-chaîne.
- FERA : RENDU à chef-css, puis wagons de correction ou T31/T32.
### M3.chef-perf
- FAIT : mesure de départ (m3/perf-mesure-1111) ; 5 wagons : perf-team (lectures Team 22 → 5 requêtes, migration 20261111431000 AUS), perf-plan (Wochenplan 1 966 → 1 514 ms ; FAUTE perf-plan-1 App.jsx ; perf-plan-2 posé @78bc3693bc), perf-stamm (Stammdaten Büro 2 243 → 1 586 ms, GF 2 159 → 1 387 ; FAUTE perf-stamm-01 posée @75bc4b7233), perf-rendu (3 points de rendu mesurés), perf-double (attente en série 15,2 → 5,6 s par tournée ; FAUTE src/supabase.js + kvEigen + eigenVorab) ; sondes-garde @0643687226 (88 scripts sous vitest + garde, N=0) ; recompte ZÉRO ROUGE : wortlaut-477 ⑦ et sim5-t6u-16 ⑨ VERTS sur la 33a ; p047 = préexistant (pris M1.ba-02).
- EN COURS : chef de T27–T30 (4 fenêtres ouvertes 07:34Z).
- FERA : relire et rendre T27–T30 ; ligne de base vitesse du 34 sur la 33a (5 écrans) ; suivre les FAUTES perf chez A.
### M3.t27 / t28 / t29 / t30 (sous chef-perf)
- T27 statuts en clair (table unique statut → libellé, 32 endroits, banc « aucune clé brute »).
- T28 états d'erreur sur 41 écrans (sGet signale l'erreur → FAUTE A.chef-lib ; LeerOderFehler ; ui:fehlerzustand AUS).
- T29 « Rückgängig » après suppression/archivage. T30 plan MA vide : « Erneut laden ».
- Détail exact : POINT D'ARRÊT de chaque branche, partie AUTOMATIQUE.
### M3.t34-45, M3.t39-35, M3.t33-46 (sous M3, démarrées 07:35Z)
- T34 tableau de bord métier (cockpit:metier AUS) puis T45 page « entreprise vivante » GF/Admin.
- T39 Postfach par domaine (postfach:domaenen AUS) puis T35 PDF Audit-Mappe + rapport Datencenter partagé.
- T33 tutoriel des profils bureau (src/lib/tutorial = A → module ou FAUTE) puis T46 tutoriel intégré phase 2 (AUS, aucune bascule avant le 16.12).
- Détail exact : POINT D'ARRÊT de chaque branche, partie AUTOMATIQUE.

## 10. Partie AUTOMATIQUE
UEBERGABE-AUTO.md (même dossier) : têtes poussées de TOUTES les branches m3/* + leur POINT D'ARRÊT extrait du RAPPORT + messages « UEBERGABE ». Régénérée toutes les 5 min par M3 ; M2 la régénère avec `bash gen-uebergabe.sh > UEBERGABE-AUTO.md`.
Règle donnée à toutes les fenêtres (07:55Z) : commit WIP + push + POINT D'ARRÊT toutes les 10 min, même à moitié fait — ce qui n'est pas poussé n'existe pas pour M2.
