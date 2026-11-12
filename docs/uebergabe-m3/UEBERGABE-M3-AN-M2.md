# PASSATION M3 → M2 — SIGNAL DONNÉ 12.11 10:10Z

Le compte M3 n'aura plus d'usage. M2 reprend TOUT, exactement où M3 s'est arrêté.
Ce fichier : branche m3/uebergabe-1112. Il est complété à 08:10Z avec le POINT D'ARRÊT de chaque fenêtre (messages bus « UEBERGABE <adresse> »).

## 0. SIGNAL DONNÉ — 12.11 10:10Z (le propriétaire : « fait l'übergabe maintenant pour toutes les fenêtres »)
⚠ TOUTES LES FENÊTRES M3 SONT ARRÊTÉES (fin d'usage du compte M3). M2 continue EXACTEMENT là où chacune s'est arrêtée : sa dernière tête poussée (table §2) + le POINT D'ARRÊT de son RAPPORT (extrait mot pour mot dans UEBERGABE-AUTO.md, §10). Pour chaque fenêtre : M2 ouvre une session à lui sur la même branche m3/*, lit le RAPPORT, reprend l'étape « prochaine », pousse sur la MÊME branche (pas de force-push), mêmes règles.
Ordre de reprise conseillé : (1) W10-glocke (presque fini : rejeu des lecteurs + build + RENDU) ; (2) H-CSS-POSTFACH (déjà RENDU : suivre l'express chez A) ; (3) W9-contraste ; (4) W11-chat-sticky ; (5) concepts perf de chef-perf, poussés (W1 verlauf_seite ×2 au Wochenplan, W2 tâche longue Lohn, W3 resize) : lancer W1 ; (6) has-invalidation au 35 (déjà chez A.chef-uniques @445adf7d46).
Ce que M2 fait (5 minutes) :
1. Lire ce fichier, puis `node bus.mjs lire --moi M3` : les messages adressés à M3 restent sur le bus, M2 les traite comme M3.
2. Envoyer un INFO à A et M1, et sur le BUS à chaque adresse M3.x vivante de la table §2 : « M2 coordonne le compte M3 à partir de HH:MM ». send_message ne marche que depuis le compte M3, donc M2 écrit aux fenêtres par le BUS.
3. Reprendre la chaîne de battement « Bus M3 5 min » : rm dist, fetch, lire, ack, contrôle des sauvegardes (alerte au-delà de 15 min ou branche non poussée), merge des trains dans has-invalidation, republier etat/M3.md. Le script de M3 est décrit au §6 ; les branches à suivre sont dans la table §2.
4. Les fenêtres M3.x continuent sur leurs branches m3/* : chacune a un POINT D'ARRÊT dans son RAPPORT. Si une fenêtre est bloquée ou morte, M2 reprend depuis ce POINT D'ARRÊT, dans une session à lui.
5. Republier etat/M3.md et annuaire/M3.md, ou les fondre dans ceux de M2, au choix d'A.

## 1. État général (10:10Z)
- PROD = coord/train-ecrans-5 @41e9dfc9f7 (logo v2 partout ; avant : 0ff68935e1 logo v2, bc5303fb60 logo, ed6b4c7ad0 express 33b).
- Train 34 figé par A.chef-train. has-invalidation est SORTI du 34 (c-stat-05) puis levé (§3) → visé au 35.
- RÈGLES : ZÉRO ROUGE ; navigateur QUE par vitest, garde @6dfaaf9adb dans l'arbre, env -u VITE_SUPABASE_*, ET sous lanceur-sur.sh (lanceur-piège de M2, N=0), liste explicite des *-browser ; jamais executablePath, jamais un build servi ; dist supprimé ; 2e infraction d'une fenêtre = fenêtre ARRÊTÉE (règle A …dw0m) ; aucun nom de personne ; Smart et Josan Assistant = M2.
- INFRACTIONS : audit-gf, 2e infraction (08:21–08:31Z) → ARRÊTÉE et archivée ; A a contrôlé la prod de 07:30 à 08:55Z, aucun dégât. audit-buero, 1re infraction (09:20–09:40Z, N=21 vers Google au rejeu, 0 Supabase) → elle continue ; contrôle prod demandé à A (…mz75), RÉPONSE ATTENDUE.
- FILE DE TRAVAIL : les 12 lignes M3 sont RENDUES (T27 T28 T29 T30 T33 T34 T35 T39 T45 T46 ; T31, T32 : CSS, chez chef-css). Les FAUTES App.jsx sont chez A.chef-uniques.
- AUDIT CSS : 5 profils validés. Büro 1418/1420 (2 erreurs voulues à 320 px), Dispo 1460/1460, MA 320/320, GF 2920/2920, Admin 4200/4200 (avec carte d'aide et 9 voiles ; 4 voiles écartés sur mesure). Limite de la sonde : 1 famille de contraste sur 7 mal chiffrée (fondu) → chaque wagon re-mesure avant de corriger.

## 2. Fenêtres du compte M3 à 10:10Z (6 vivantes)
| adresse | session | travail en cours | branche | tête 10:10Z | POINT D'ARRÊT |
|---|---|---|---|---|---|
| M3 (coordinateur) | session_01XpNVG56c1LaSYGDS7B39Eo | coordination ; wagon has-invalidation | m3/has-invalidation-1111 | 4cb092d46b | §3 |
| M3.chef-css | session_01XpNVG3UM9sVtFtGQVSyZx1 | pilote les wagons CSS W8–W11 ; JETON styles.js (remplacements seulement) | m3/css-styles-1111 ; m3/css-balayage-1111 | 9cdb63778b ; 71fc3d0079 | RAPPORT de css-balayage (passation W9…) |
| M3.audit-dispo | session_01XpNVG3oHRvhhRYxYYyAvJf | W10-glocke : rejeu de 298 lecteurs, build, puis RENDU à chef-css | m3/css-glocke-1112 | 0d9f75c8cd | RAPPORT de la branche |
| M3.audit-buero | session_01XpNVG5xW89QwLmY3SKASsd | W9-contraste (7 familles, re-mesure avant correction) | m3/css-contraste-1112 | 89442b5b6e | RAPPORT de la branche |
| M3.audit-admin | session_01XpNVG4Kw9vTh2umj3e4AYD | W11-chat-sticky (banc de peinture, aucun correctif posé) | m3/css-chat-cls-1112 | 2dbb0093b2 | RAPPORT-m3-css-chat-cls-1112.md §B.4 |
| M3.chef-perf | session_01XpNVG5AqW9niPWxWVNGHGc | 3 concepts perf (écrans les plus lents) + 1 wagon en vite dev | m3/perf-mesure-1111 | 81a9199ac4 | RAPPORT de la branche |
ARCHIVÉES (travail fini, branches poussées) : t27 @80b2064f98, t28 @aaec781365, t29 @6f02f1fb4e, t30 @73cfbb827f, t33-46 (t33 @96f8797043, t46 @a56d1a588f), t34-45 (t34 @b29f0999cc, t45 @d39ff0aa8f), t39-35 (t39 @ec55cdbe01, t35 @4afafe2a99), audit-ma @a608311bd3. ARRÊTÉE pour faute : audit-gf (audit GF @19cfa7d3f5 validé ; NavFaden repris par audit-dispo).

## 3. Wagons M3 et leur état (10:10Z)
| wagon | branche | tête | état / prochaine étape |
|---|---|---|---|
| has-invalidation (:has → marque de racine) | m3/has-invalidation-1111 | 4cb092d46b | Sorti du 34 (c-stat-05 « Invalid hook call »). Levée (b) posée par M3 : useWurzelMarke sur useState paresseux, sans useCallback ; 260 fichiers / 2792 verts. A.chef-uniques l'a refondu → a/chef-uniques-hasinval-1111 @445adf7d46 (167 f. verts) POUR LE 35. Il part AVEC le patch App.jsx de 4 lignes. |
| H-CSS-POSTFACH (hotfix du propriétaire) | m3/h-css-postfach-1112 | bb1434959b | RENDU WAGON à A (…zf7o) : 154 → 0 fautes sur 16 cases, prêt pour l'EXPRESS. Suivre la pose et le dire au propriétaire. |
| W8-navfaden (cibles souris ≥ 24 px) | m3/css-navfaden-1112 | f14222bbc0 | RENDU (audit-dispo, après l'arrêt de gf). |
| W10-glocke (actions du panneau de notifications) | m3/css-glocke-1112 | 0d9f75c8cd | RAPPORT final poussé : les 2 défauts corrigés, 8/8. bestaetigen en sombre 1,08 → 7,3:1 ; styles.js l.6737 .nc-item.erledigt opacity .55 → .85 (autorisé par chef-css, commit à part 2496d6e2ab), banc 8/8 ; reste rejeu des lecteurs + build → RENDU. |
| W9-contraste | m3/css-contraste-1112 | 89442b5b6e | en cours (audit-buero). |
| W11-chat-sticky | m3/css-chat-cls-1112 | 2dbb0093b2 | RENDU de mesure (audit-admin) : 3 défauts tranchés, AUCUN correctif posé → la correction reste à faire (voir RAPPORT). |
| W4b, W7, W5c, W6, css-styles | m3/css-* | voir AUTO | au 34 (verdicts d'A.chef-train). Jeton styles.js à RENDRE à A après pose. |
| W3 vitesse Team (remesure forcée au montage) | m3/perf-team-rendu-1112 | 438012487e | FAIT par chef-perf à 10:08Z : banc rouge→vert, lecteurs 0 rouge (9 navigateur sous piège N=0). Gain NON démontré en vite dev → mesure en build après OUI d'A (…itcr). Concepts W1/W2/W3 : m3/perf-mesure-1111 @d531286e63 (POINT D ARRÊT 10:10Z, docs/m3-perf-mesure-1111/CONCEPTS-vitesse-34.md) ; chef-perf attend la consigne pour W1/W2 → M2 la donne. W2 (Lohn) touche un fichier de paie ouvert par M1 et M2 : à arbitrer avant de le lancer. |
| perf-team/plan/stamm/rendu/double | m3/perf-*-1111 | voir AUTO | perf-double part au 35 par A.chef-lib ou par jeton. |
| T27…T46 | m3/tNN-1112 | voir §2 | RENDUS ; FAUTES App.jsx chez A.chef-uniques ; T34/T45 refaits sur la DEMANDE …ybk7 (istAdmin, faute-m3 sous docs). |

## 4. Ouvert chez A (à suivre)
- Contrôle prod 09:20–09:40Z (infraction audit-buero) : …mz75.
- DEMANDE build pour la vitesse (chef-perf) : …itcr. Aucun build avant un OUI.
- FAUTE outillage v10.oeil-sol-propre-port-libre (spawn de npm run build sans NODE_ENV=production) : …nz0r.
- T46 : commentaire App.jsx:615 périmé (drapeau intégré déjà OUVERT) ; clé neuve josan:tutorial:phase2 ÉTEINTE.
- T27 : statusWort pour 4 tables (des mots d'écran changent) ; T29 : le geste « retirer » (FAUTES App.jsx).
- Noms de la démo dans 10 anciens commits poussés : décision chez A (rien réécrit).
- p084-01-doppeltipp-frage-browser et p047 lancent sans doute le Chromium COMPLET (sorties Google) : à corriger par leurs porteurs.

## 5. Promesses au propriétaire
- Dire ce qui part en prod à chaque train ou express (prochains : express Postfach ; 34 ; has-invalidation au 35).
- Corrections CSS en cours : W9, W10, W11 ; puis les familles suivantes (texte qui déborde, cibles tactiles).
- Vitesse ressentie : les concepts de chef-perf, puis les wagons.
- Signaler toute fenêtre qui n'enregistre pas (push au moins toutes les 15 min).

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
