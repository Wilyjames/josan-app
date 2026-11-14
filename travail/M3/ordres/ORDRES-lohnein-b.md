# ORDRES-lohnein-b — boîtes inbox/M3.* (2e moitié : M3.perf-double → M3.vitesse) · CONTRE-LECTURE · LECTURE SEULE

Auteur : M3.lohnein, 14.11.2026, 06:00Z. PROD = coord/train-ecrans-5 @86cba9abef ; 39 = origin/a/train39b-1113.
19 boîtes, 152 messages (hors ACK). M3.app37 signale (…on9i, 05:54Z) que ces boîtes sont DÉJÀ couvertes par travail/M3/ordres/ORDRES-app37.md (v2.1) : ce fichier ne le refait pas ; il donne une **contre-lecture indépendante** des lots, preuve à l'appui, et les **ÉCARTS** avec ORDRES-app37.
Méthode : `git grep`/`git cat-file` dans @86cba9abef puis dans le 39 (ligne de code ou fichier, hors tests sauf banc seul), ascendance des têtes rendues (`git merge-base --is-ancestor`), et pour les branches non incluses, l'outil travail/M3.lohnein/tri.mjs (lignes de code de chaque commit propre).

## ÉCARTS avec ORDRES-app37 (à corriger chez app37)
| message | ORDRES-app37 dit | contre-lecture (preuve) |
|---|---|---|
| inbox/M3.t27/20261112T073355Z (BRIEF T27) — idem M3.t29/…073400Z (T29), M3.t30/…073403Z (T30) | PAS EN PROD : coord/bus-1111@4cc47e0b16 ajouterait 321 fichiers | **EN PROD** : têtes m3/t27-1112 @80b2064f98, m3/t29-1112 @6f02f1fb4e, m3/t30-1112 @73cfbb827f ancêtres de @86cba9abef ; T29 = src/legacy/App.jsx:28 (`ui:toast_rueckgaengig`), src/modules/stammdaten/archivRueckgaengig.js:16 ; T30 = src/components/LeseFehler.jsx:7 (« Erneut laden »). La branche du bus n'est pas le porteur. |
| inbox/M3.perf-plan (RENDU perf-plan, …4sxc) | PAS EN PROD : m2/zero-verwaltung-av-1111@85772f5042 | **EN PROD pour la part perf-plan** : src/modules/bestaetigung/repository.js:937 (commentaire « M3.perf-plan (11.11) » + garde `abwesenheitsKonflikte(...)` : pas de relecture de state:monatsabschluss sans conflit) ; banc src/modules/bestaetigung/__tests__/perf-plan-1111-monatsabschluss-nur-bei-konflikt.test.js @86cba9abef. Les « FAUTES A » du même rendu : verlaufTabelle.js:215 EN PROD (voir W1). |
| inbox/M3.rech (lot « onglet 2025 », jeton App.jsx n°11, …obls) | m3/rech-2025-39-1114 : contenu dans le 39 @e62014b12c | **RETIRÉ du 39** par le commit de revert ce9f37334d (« ordre du propriétaire 14.11 : on laisse les factures 2025 ») ; `blattMeldung` absent @39 et @86cba9abef. Sans objet (refus du propriétaire), pas « au 39 ». |

## Lots portés par ces boîtes (verdicts prouvés)
| source (boîte/message) | promis / rendu | verdict et preuve |
|---|---|---|
| M3.perf-double/…225332Z, M3.perf-plan/…225930Z | cause commune « lecture double » (ligne puis part) : FAUTE à A sur supabase.js / kvEigen.js | EN PROD : src/supabase.js:210 (`eigenTeil(key, sig, vor)`, commentaire M3.perf-double) ; src/lib/kvEigen.js:62-67 (`leer` retenu) @86cba9abef |
| M3.perf-plan/…225809Z (et 4 boîtes perf) | perf-rendu : ZentraleBand.jsx / zentraleBand.css / ueberlauf.js | EN PROD : m3/perf-rendu-1111 @581592e6cd, 0 commit hors prod (tout y est entré) |
| M3.perf-*/…235455Z | MESURE rendu Stammdaten (:has(), invalidation) | pas de lot : mesure, écartée par son auteur |
| M3.perf-team/…231218Z, …144019Z | migration team_buendel_lesen 20261111431000 | EN PROD : supabase/migrations/20261111431000_team_buendel_lesen.sql @86cba9abef ; lu par src/modules/dispoteam/kommServer.js:15 |
| (perf-team-rendu, même poste) | W3 : remesure forcée de Team sortie de l'ouverture | EN PROD : src/modules/dispoteam/komm/KommVollbild.jsx:17 @86cba9abef (m3/perf-team-rendu-1112, lignes à l'identique) |
| (perf-w1-verlauf, même poste) | migration 20261112431200_m3_verlauf_seite_brut (une seule lecture du Verlauf au Wochenplan) | PAS EN PROD : migration absente @86cba9abef et @39 ; m3/perf-w1-verlauf-1112 @2331a52873 (remplacée par W1 vitesse, ci-dessous, côté client) |
| M3.team37/…063922Z, …071816Z, …073826Z | koepfe P1 : 431380→432390, 431390 v2→432400, pose acceptée | EN PROD : supabase/migrations/20261113432400_m3_koepfe_p1_schluessel_lesen_v2.sql @86cba9abef ; m3/koepfe-p1-37-1113 @fd013a7799 ancêtre de la prod. NB : le 432390 posé en prod porte un autre nom (m2_dokumente_kopf_beteiligt_spalte) |
| M3.team37/…153010Z | RENDU nav W3 (254/255) | banc seul (pas de fonction) |
| M3.rejeu37/…063541Z | W10 glocke : styles.js l.6737 opacity .55 → .85 | EN PROD : src/styles.js:6737 `.nc-item.erledigt{opacity:.85}` @86cba9abef |
| M3.rejeu37/…154509Z, M3.qmpost37/…123645Z, …124212Z | RENDUS nav L08, T35, T39 | bancs seuls (pas de fonction) ; T35/T39 : m3/t35-37-1113 @3767d5a0e4 et m3/t39-37-1113 @58f7132906 ancêtres de la prod → EN PROD |
| M3.t27…t30, M3.t33-46, M3.t34-45, M3.t39-35 (…0751*, …0753*, …0801*) | PASSATION, SAUVEGARDE 10 min, « 33b en prod » | consignes de travail, pas de lot |
| M3.t28/…073358Z | BRIEF T28 (états d'erreur) | EN PROD : src/legacy/App.jsx:922 (`ui:fehlerzustand`) @86cba9abef (voir ORDRES-lohnein, axe 2) |
| M3.t34-45/…082846Z | T45 : droit lu par role_permissions, pas par nom de rôle ; dossier faute-m3/ retiré | EN PROD : src/modules/kennzahlenSchirm/logik.js:18 (`istAdmin`, sonder.vollzugriff) @86cba9abef |
| M3.t34-45/…095104Z | RENDU T34+T45 (CockpitMetier sous la Lage, KennzahlenSchirm sous l'Audit-Mappe) | EN PROD : src/legacy/App.jsx:225 (`CockpitMetier`), :699 (`KennzahlenSchirm`) ; src/modules/cockpitMetier/CockpitMetier.jsx:8 ; m3/t34-37-1113 @3ea5badb9f ancêtre de la prod |
| (t45-37) | import statique de KennzahlenSchirm (App.jsx l.699) | refusé (« NE PAS LIVRER », le vrai wagon est en prod) — sans objet |
| M3.t40e5/… (JETON, RENDU, VERDICT) | T40 étape 5 : schalterKarte.js, normaliseurs purs | PAS EN PROD : src/lib/schalterKarte.js absent @86cba9abef et @39 ; m3/t40-e5-39-1113 @7600c78db4 |
| M3.tuto37/…145801Z, …222819Z, …204324Z | T33 (nav 83/83) ; tutoriel 13 chapitres monté au 39 ; kapitel src/lib replié | T33 EN PROD (src/modules/tutorial/kapitel/beruf-betrieb.js:14) ; tutoriel 13 AU 39 : src/modules/einsatzsteuerung/components/PlanungsPanel.jsx:323 (`data-tut-tipp`), banc src/__tests__/tutorial-13-39-1113/treize-chapitres.test.js |
| M3.tuto37/…090213Z, M3.qmpost37/…090235Z | parts M3-a / M3-b de la suite 37 | bancs seuls |
| M3.vitesse/…025813Z, …030207Z, …055435Z | W1 : une seule lecture verlauf_seite au Wochenplan (verlaufTabelle.js l.215) | EN PROD : src/lib/verlaufTabelle.js:215 @86cba9abef ; bancs src/__tests__/m3-vitesse-w1-37/ ; m3/vitesse-w1-37-1112 @0cf27a05be ancêtre de la prod |
| M3.vitesse/…031537Z | W2 : isoDay une fois par jour dans zuschlaegeFuer (porteur M1.ba-17) | EN PROD : m1/ba-17-w2-37-1113 @5c62902551 ancêtre de la prod ; banc src/__tests__/m3-vitesse-w2-1112/zuschlaege-isoday-zaehlen.rouge.test.js @86cba9abef |
| M3.rech/…082816Z, …091255Z | express n°3 Rechnungsausgang v5 sous rechnung.register_v5 ; geld.js l.289 par descripteur | EN PROD : src/legacy/App.jsx:17224 (`rechnung.register_v5`) ; src/lib/geld.js:289 (`getOwnPropertyDescriptor(schichtNr…`) ; m3/rechnung-register-v5-1113 @2217856c8b ancêtre de la prod |
| M3.rech/…235833Z, …010451Z | correctif cartes 390 (n°6) | EN PROD : m3/rech-v5-n6-1113 @89205b1387 ancêtre de la prod |
| M3.rech/…010836Z, …020540Z | Storno aux vrais en-têtes Excel (n°8), register_v5 allumé | EN PROD : m3/rech-v5-storno-39-1113 @e1f61f145c ancêtre de la prod ; src/modules/ln/registerV5.js présent @86cba9abef |
| M3.rech/…044545Z, …045555Z | R2 purge S2 : migration 20261113433130 (OUI final A.mig, HALTE) | PAS EN PROD : 20261113433130_t38r16_s2_purge_siegel.sql absente @86cba9abef et @39 ; m3/r2-purge-38-1113 @e29b453286 |
| M3.rech (reste : verdicts de tête candidate 37, URGENT App.jsx, BLOQUE jor4, infos de déploiement) | consignes de train | pas de lot |

Bilan de la contre-lecture : 23 lots — EN PROD 17 · AU 39 1 · PAS EN PROD 3 (perf-w1-verlauf 431200, T40 étape 5, R2 purge 433130) · sans objet 2 (onglet 2025, t45-37) ; écarts avec ORDRES-app37 : 3 (5 messages).
