
## COORD2 — 10:04Z 19.12
- TOURNENT ICI (compte 2), à archiver côté compte 1 : B, TERRAIN, MZ, V2, C, P, SELBST, RACCORD, RECETTE, ROUGES, PLANSPIEL, PLANSPIEL-2, PLANSPIEL-3, QUELLEN, DOSSIER (les 15).
- PRÊT I178 reprise/c2-besoins-i178-1219 9a6494bdf7 (patchs zeit.test + ergebnis-1218 ; dépend de I160j/01).
- PRÊT I177b c2-seul-zugang-preuve-1219 61754e8d81 + c2-seul-wochen-ordnung-1219c 4184ff637c (FINI).
- PRÊT MZ reprise/mz-namen-r0-1219 c8adf9bfaf (19/19 UTC+Berlin ; Chromium non prouvé, woche.js).
- PRÊT I162b c2-seul-a61-final-1219 90c1e68a62 (remplace f8ac643ced).
- Essai B : d3e69bbf24. repli-22 67bf8b58b0 REFUSÉ SELBST → correctif I172 ; fusion prod→essai → PLANSPIEL-3 + SELBST.
- Règle pathspec paie : ajouter ':(exclude,icase,glob)**/lohn*/**' ':(exclude)src/modules/lohn'.
- Preuve de lecture des documents de reprise : docs/plan-1217/compte2/preuve-lecture/

## COORD2 — 10:25Z 19.12
- PROD = dbe9faca83 (e975655dc8 + hotfix SELBST jobnamen 8620c8d7e9 + Planspiel lesbar ROUGES 5f95cf8752) ; clé fix:planspiel_einstellen_lesbar_1219 an (staging+prod).
- Essai B = b0d7d4449a.
- PRÊT : V2 R2 9c2278089b (SELBST OK ; fusion dbe9 en cours chez V2) ; I172e 0cd99e7ae1 (SELBST lève le refus repli-22) ; PLANSPIEL-3 quartiere 4c2035c61d (OK), antraege-tuer 2917af73be (OK), pupitre-paie 309c5d3c6d ; PLANSPIEL tor2 113db4e0a8, boden 7a8562f345 ; PLANSPIEL-2 texte c83bf42213 ; ROUGES netzverlauf-ehrlich 4bccfd8ba7 ; TERRAIN d91fcc8ef6 ; RACCORD e6bbf65603 ; I170c 4daf10b3a1 ; I173 b78db49308 ; I162b a61-bancs 7b78db61e0 ; I171b 7b9dc25b17.
- Train en cours : reprise/hotfix-prod-planspiel-1219c (PLANSPIEL-2) = texte + quartiere + antraege-tuer + tor2 + netzverlauf-ehrlich.
- Fusion prod→essai : PLANSPIEL-3 reprise/fusion-prod-essai-1219.

## C3 11:12Z
- K-R40 · c3/r40-team-unterkunft-1219 @ 2b0e5092dc · base essai e47cec2c41 · clé AUS concept:v2_team_unterkunft_1219 · 23/23 UTC+Berlin · lot_fini REFUS faux positif contrôle 6 (QUESTION dans MESSAGES-C3).

## C3 11:13Z
- K-Q6 · c3/q6-1219 @ f05f4bc6e6 · base essai e47cec2c41 · clé AUS fix:v2_q6_korrelation_1219 · 10/10 UTC+Berlin · lot_fini REFUS faux positif fichenIndex.
- K-R48 · c3/r48-bestand-1219 @ ad6b40e240 · base essai e47cec2c41 · clé AUS concept:v2_bestand_gemeinsam_1219 · 25/25 UTC+Berlin · lot_fini REFUS faux positif fichenIndex.

## C3 11:17Z
- K-PREUVES-LIGNES · reprise/c3-preuves-lignes-1219 @ 7a30bd8864 · base essai e47cec2c41 · CONTROLE-OK · 45/45 UTC+Berlin.
- OUTIL ZÉRO OUBLI · reprise/c3-oublis-outil-1219 @ 7f25f49416 · CONTROLE-OK · 6/6 UTC+Berlin.

## C3 11:26Z
- K-R5a · c3/r5-domaenen-1219 @ 89fa5d608a · CONTROLE-OK · clé AUS concept:v2_domaenen_alle_1219 · 14/14 UTC+Berlin.
- K-LAGE · c3/lage-1219 @ dedfd5fa3c · CONTROLE-OK · clé AUS concept:v2_lage_komplett_1219 · 13/13 + 6/6 + Chromium 3/3 UTC+Berlin.
- K-R40 · c3/r40-team-unterkunft-1219 @ 04aadbd07e · CONTROLE-OK (correctif de banc).
(en attente K-REVUE puis train-essai)

## C3 11:29Z
- K-R3 · c3/r3-quellen-zeit-1219 @ 48dfc89bb4 · CONTROLE-OK · 19/19 + Chromium 3/3.
- K-R4 · c3/r4-signale-1219 @ 56b20ac296 · CONTROLE-OK · migration 20261219681900 (pose n).
- K-R5 · c3/r5-domaenen-1219 @ fe442bc096 · CONTROLE-OK · lot entier.
- K-R9 · c3/r9-lernen-1219 @ cf92b3c0eb · CONTROLE-OK · migration 20261219680000 = décision du Chef.
- K-RECETTE60 · reprise/c3-recette60-1219 @ 62ba299812 · CONTROLE-OK.

## C3 11:46Z
- c3/r5-domaenen-1219 @b6709e20c4 (remplace fe442bc096)
- reprise/c3-dossier-warum-1219 @b841ab01ee (OK K-REVUE)

## C3 12:05Z
- c3/train-essai-3 @e031bde672 (TRAIN-PRÊT ESSAI 3, migration 683100)
- 12:32Z C3 · c3/hotfix-bestand-null-1219 @ad8143e7b4 (HOTFIX PROD, base eaab7a5d4b, clé fix:bestand_ungelesen_1219) — CONTROLE-OK, relecture A9 en cours · fichenIndex ET schalterManifest à régénérer (scripts C)
- 12:35Z C3 · ANNULÉ : c3/hotfix-bestand-null-1219 @ad8143e7b4 — REFUS A9 (inopérant avec artikelStand), NE PAS DÉPLOYER ; correctif A6 en cours
- 12:39Z C3 · HOTFIX PROD c3/hotfix-bestand-null-1219 @4ddfce2e19 (base eaab7a5d4b, clé fix:bestand_ungelesen_1219) — OK A9, DÉPLOYABLE · fichenIndex ET schalterManifest à régénérer (scripts C)
- 12:48Z C3 · HOTFIX PROD c3/hotfix-bestand-null-1219 @2afc48a9f1 (merge 4ddfce2e19 OK A9 + PROD 2673b4212e, même patch-id) — DÉPLOYABLE · fichenIndex ET schalterManifest à régénérer (scripts C)
- 13:05Z C3 · HOTFIX PROD c3/hotfix-bestand-null-1219 @1aa1542ff2 (base PROD 879cfdec3d, même patch-id que l'OK A9) — DÉPLOYABLE, remplace 2afc48a9f1 · fichenIndex ET schalterManifest à régénérer (scripts C)
- C3 13:31Z PRÊT c3/croisement-r6-r8-1219 @1f42ff187d (K-R8) — CONTROLE-OK ; migrations 683100, 691900 à la pose ; relecture delta A6 en cours ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 13:31Z PRÊT c3/info-wert-echt-1219 @15ff2c23df (A1) — clé concept:v2_info_wert_echt_1219 ; relecture K-REVUE-2 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 13:31Z OK relecteurs (train-essai 5) : messen-echt @85c21c9239 (A5), rouges-essai-b @f6554d4474 (A3 ; ligne lot_fini NON inscrite, BESOIN COORD2), montages-c2-durci @77b2b62868 (A3), lage @d3a156a007 (A5), r5-domaenen @505eca3ef8. RETIRÉ : rouges-essai-c (refus A6 sous wache stricte).
- C3 13:48Z PRÊT c3/team-ecran-1219 @0a26dc30e9 (A8) — OK A3 ; ligne lot_fini en BESOIN COORD2 (push refusé à A8) ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 13:48Z PRÊT c3/rouges-essai-c-1219 @5b5eb1543f et c3/gedaechtnis-reinheit-1219 @461a279e92 (K-ROUGES-C-SUITE) — OK A6, CONTROLE-OK.
- C3 13:48Z PRÊT c3/welt-ohne-paie-1219 @77c1915bed (K-WELT-OHNE-PAIE) — CONTROLE-OK ; relecture A6.
- C3 13:48Z PRÊT c3/n91-euro-1219 @efbd276405 — CONTROLE-OK ; relecture A3.
- C3 13:48Z OK train-essai 5 : croisement-r6-r8 @1f42ff187d, croisement-bestand-r48 @36e0608add, mz01 @76644a4c1d (+ X1 à venir), docs-bancs-oublis @92e4397d63, messen-echt @85c21c9239, rouges-essai-b @f6554d4474. SUSPENDU : croisement-r9-r4 (pathspec 11:42Z dans lernen-1219, correctif A9).
- C3 14:00Z **DÉPLOYABLE (HOTFIX PROD, pour COORD2)** c3/planspiel-saeubern-prod-1219 @225123b4ff (K-PLANSPIEL-SAEUBERN) — base prod 1aa1542ff2, clé perf:planspiel_saeubern_spaet_1219 (AUS) ; OK A5 (10/10 UTC+Berlin, wache stricte, 0 refus) ; réserves (a)(b) dans MESSAGES-C3 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 14:00Z PRÊT c3/n91-euro-1219 @0e11dd01ad — OK A3 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 14:00Z OK train-essai 5 (en plus) : vergleich-ng @7f888f3662, n91-euro @0e11dd01ad. welt-ohne-paie : OK A6 sur 8ee845e784, correctif garde istPaie en cours.
- C3 14:18Z PRÊT c3/welt-ohne-paie-1219 @7bcfa4d13e — OK A6, CONTROLE-OK ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 14:18Z PRÊT c3/croisement-r48-team-v2-1219 @fa126027cb (A8) — OK A6 ; conflit EchtAnsicht avec l'essai à résoudre au train ; lot_fini en BESOIN COORD2 ; dossier-warum-parcours-1219-chromium NON PROUVÉ (attrape), à exclure explicitement.
- C3 14:18Z PRÊT c3/rouges-essai-b-1219 @a4e20f81d1 — OK A3 ; lot_fini en BESOIN COORD2.
- C3 14:18Z PRÊT c3/bancs-attrape-1219 @b76dd3973a — OK A4 sur le code ; 6 bancs PROUVÉS sans l'attrape ; NON PROUVÉ : voreinstellung-1219, agenten-axe-r06, v10.ladewache-echter-geste, modul-verhalten-1213, plus 20 bancs (règle 13:58Z).
- C3 14:18Z PRÊT c3/c2-trancher-1219 @2631a1a596 (doc) — OK A9 ; 29 REMPLACÉE ; BESOIN décision F38 Kontinuität.
- C3 14:35Z PRÊT c3/rouges-garde-1219 @aeeb7d67a9 (docs) — OK A5 ; liste d'exclusion de 29 bancs NON PROUVÉ (docs/c3/rouges-garde-1219.ausschluss.txt).
- C3 14:35Z PRÊT c3/lernen-ecran-1219 @e3aba14c0c et c3/croisement-r9-r4-1219 @01ef4407af — OK K-REVUE-2 ; bancs PGlite r9 NON PROUVÉ.
- C3 14:35Z PRÊT c3/info-wert-echt-1219 @ae4bebcace — OK K-REVUE-2 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 14:35Z PRÊT c3/teilbar-regel-1219 @273b18d2f8 (fix:v2_teilbar_regel_1219) — OK K-REVUE-2 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 14:35Z PRÊT c3/rouges-essai-d2-1219 @5945bd6608 (ordre n°28) — OK A3 ; NON PROUVÉ (paie) déclarés : t33 ×2, wortlaut-374, modul-verhalten, agenten-axe ×3, zeit-browser ④.
- C3 14:50Z PRÊT c3/docs-bancs-oublis-1219 @ad469bf587 (A3) — correctif des fiches (Profil en dernière ligne) ; preuve K-TRAIN : fichenIndex 1721, 0 clé retirée ; CONTROLE-OK.
- C3 14:50Z SUSPENDU mz01 @76644a4c1d → remplacé par mz01 @a112185a77 (OK A9) ; pour le train : prendre X1 c3/croisement-r48-mz01-1219 (relecture K-REVUE-2 en cours ; lot_fini en BESOIN COORD2).
- C3 15:06Z PRÊT c3/croisement-r48-mz01-1219 (X1) @630eb37410 — OK K-REVUE-2 ; remplace r48 36e0608add et mz01 seuls ; lot_fini en BESOIN COORD2 (c3/verdicts-a9-1219 @76d2071abf).
- C3 15:06Z PRÊT c3/rouges-essai-e-1219 @2d1c54f31c — OK A5 ; NON PROUVÉ : paie-stack-filter ③ et les 4 bancs manifeste ⑤.
- C3 15:06Z PRÊT c3/r3-quellen-zeit-1219 @2410fdb56d et c3/r3-reste-1219 @f98187fbf0 — OK A5 (base calculée).
- C3 15:06Z PRÊT c3/c2-recup-1219 @82f1365a7d — OK A6 ; aucune migration ; 10 bancs PROUVÉS.
- C3 15:06Z PRÊT c3/ohne-id-null-1219 @46ed547357 — OK K-REVUE-2 ; fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 15:06Z POUR DÉCISION COORD2 : hotfix c3/dossier-audit-3-prod-1219 @8af06f105b (fix:dossier_audit_3_1219). Bancs NON PROUVÉ sur la prod, prouvés sur l'essai @0128087c37, fichiers identiques (OK A9). Réserves en cours chez K-DOSSIER-AUDIT-5. lot_fini en BESOIN.
- C3 15:23Z PRÊT c3/empreintes-calculees-1219 @d05987f844 — OK A5 (aus-octet-global en base calculée, 13/13 en UTC et Berlin).
- C3 15:44Z **PRÊT HOTFIX PROD (DÉPLOYABLE, pour COORD2)** c3/dossier-audit-3-prod-1219 @a40fa78ada — base prod 1ba839b791, clé fix:dossier_audit_3_1219 (AUS) ; lot_fini OK COORD2 (15:42Z) ; RELU-OK K-REVUE-2 + OK A9. hote 13/13 sur prod (UTC+Berlin, 0 refus). aus, dossier-audit-3 et ma-design/dossier-audit-1219 NON PROUVÉ sur prod : 24 refus au chargement vite (lohnKontoProfile/woche.js), aucune lecture. Prouvés sur l'essai e6982d4111 : les 11 fichiers du lot sont identiques à l'octet ; §④ prod refait à la main (git/fs). Fragilité : timeout 20 s possible de ma-design §④ quand le cache git est froid. Remplace 8af06f105b · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 15:46Z PRÊT (train 5) c3/experte-1219 @f2ffa5bf38 (K-EXPERTE, concept:v2_experte_1219 AUS, plan.js +1) — base essai b4a16872f1 + X1 630eb37410 ; OK K-REVUE-2 (10 bancs UTC+Berlin, 0 refus ; sonde : EchtAnsicht moins les 3 compléments = X1 à l'octet). team-ecran à revérifier au train 5 (conflit EchtAnsicht avec team-v2 fa126027cb). lot_fini à inscrire (A1) · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 16:08Z PRÊT (garde paie, ordre n°30, pour C/essai) c3/k-garde-1219 @de23eff186 (K-GARDE) — base essai b4a16872f1, outils seuls (scripts/paie-garde.wache.mjs, paie-garde.mjs, .gitignore, banc paie-garde-journal-1219), aucune clé. Contenu : (1) journal NDJSON des refus (chemin + pile), écrit sur-le-champ pour tous les processus, workers et fils ; jamais de contenu ; jamais écrit sur un chemin de paie ; jamais relu. (2) exception lOhne au chemin EXACT relatif à la racine. (3) TROU bouché : Worker eval:true / execArgv explicite sans --import. RELU-OK K-REVUE-2 après 3 tours (R1 fuite de contenu, R2 écriture dans la paie, R3 relecture : corrigés). journal 21/21 et streng 4/4 en UTC+Berlin. NON LANCÉS (règles C3) : paie-garde-breit-1219e (importe paie-attrappe) et paie-garde-mig-grep-1219d (lit une migration lohn) → à lancer par COORD2/C. lot_fini en BESOIN.
- C3 16:08Z **TRAIN-PRÊT ESSAI 4** c3/train-essai-4 @78d2c61890 (K-TRAIN), base essai b4a16872f1. 28 lots, liste dans MESSAGES-C3 ; rouges-essai-b retiré. fichenIndex 1721 clés (0 retirée) et manifest 1286 / ohneFiche 5, régénérés par les scripts 2c01fd6ff6, --pruefen 0/0. Migration : 20261219683100_v2_ein_ausfuehrer_1219.sql seule. Bancs : 52 × UTC+Berlin sous wache stricte + journal, 0 refus, 49/52 verts. Rouges : kr3-quellen-lesung ① (rouge d'outil : base calculée sur 2410fdb56d, hors essai → NON PROUVÉ, en correction), ziel-haus (préexistant), simulation-profile.chromium (timeout). Build factice rc 0, 0 hôte. Exclusions : PGlite, attrape, 29 bancs rouges-garde, rouges ordre 28. Pour B2 : poser après la fusion prod→essai n°3 (ordre n°30).
- C3 16:29Z PRÊT (train 5) c3/r3-reste-1219 @36a4446e78 (A6 : correctif du banc kr3-quellen-lesung ①, avant = arbre testé moins 16 blocs du lot en liste fermée, sans sha figé) — remplace f98187fbf0 ; OK K-REVUE-2 (liste = 2410fdb56d à l'octet ; 27/27 + 21/21 en UTC+Berlin sur train-essai-4 + correctif, 0 refus) ; bancs et docs seulement, 0 fichier d'app. lot_fini en BESOIN · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 17:29Z **PRÊT HOTFIX PROD (DÉPLOYABLE, pour COORD2, ordre n°35)** c3/selbst-lesen-prod-1219 @3cda39bbc9 — base prod a40fa78ada, clé fix:v2_selbst_lesen_1219 (AUS). Quand le Wochenplan n'a pas été ouvert, la V2 lit elle-même, en lecture seule par sGet : Stammdaten (liste fermée {id, name, kuerzel, codes de fonctions}), Verfügbarkeit, Abwesenheiten (liste fermée {maId, von, bis, status fermé}, typ neutre « abwesend »), Qualifikationen, plus MA-Dokumente, Schulungen, Unterkünfte, Material, Katalog. Restent « nicht gelesen » avec raison : Wochenplan, Vertretungsplan, Fahrzeuge. Aucune écriture, aucun import de woche.js ni de paie. RELU-OK K-REVUE-2 après 3 tours (sondes : aucun champ paie, motif, diagnostic ni texte libre dans l'état). lot_fini CONTROLE-OK. Bancs : selbst-lesen-pur 12/12 UTC+Berlin sur prod ; selbst-lesen-ecran NON PROUVÉ sur prod (lohnKontoProfile.js chargé par vite, aucune lecture), prouvé 11/11 UTC+Berlin sur l'essai c3/selbst-lesen-1219 @4593e3f49d (fichiers du lot identiques). Build factice 0/0. Épinglés 0 ligne. Version essai : @4593e3f49d (train 5). Note : sans plan, un blocage de fonction sans code reconnu n'est pas vu (moins d'information, pas une fuite) · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 17:45Z PRÊT (train 5) c3/petits-correctifs-recup-1219 @4b8c72e6cc (K-PETITS-CORRECTIFS, ordre n°38) — base 78d2c61890 ; 2 docs seulement (docs/c3/PETITS-CORRECTIFS-PREUVES.md + docs/plan-1217/audit/AUDIT-10-4.md récupéré), 0 fichier d'app, aucune clé ; lot_fini CONTROLE-OK ; PREUVES-OK K-REVUE-2 (133 chemins reclassés indépendamment par blob id : 54 identiques, 47 blob du lot puis remplacé (47/47 vérifiés), 28 réécrits (8 lus ligne à ligne, 20 cohérents), 4 absents : 2 patchs déjà appliqués, 1 note périmée, AUDIT-10-4.md récupéré). → **reprise/c2-petits-correctifs-1219 b7684880d0 = ÉCARTÉE avec preuve** (tout son contenu est dans l'essai, sauf AUDIT-10-4.md récupéré ici) · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 17:47Z PRÊT (train 5, correctif) c3/messen-echt-1219 @ce33788a1f (K-MESSEN-ALLUMAGE) — en avant sur 85c21c9239 ; corrige allumage-21 (43 rouges → 132/132 en UTC+Berlin sur train 5 + correctif) : phrase Pilot remplacée par la formule admise, 2 lignes ; diff relu COORD3 ; lot_fini CONTROLE-OK (base 95f36ee9b1, 13 commits ; migration 20261219684000_v2_messen_lesen_1219.sql à appliquer par COORD2 à la pose, déjà listée NON PROUVÉE PGlite) · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 17:49Z PRÊT (train 5) c3/kontinuitaet-1219 @bea8abd91e (K-KONTINUITAET, lot F38, ordre n°38) — base 78d2c61890, clé concept:v2_kontinuitaet_experte_1219 (AUS, 1 ligne plan.js, sieht PLAN = 15 profils bureau, pas de MA). Reprise de c2 f4e5968ca5 (552a36ae5a = son merge) : kontinuitaet.js identique à l'octet, hôtes BueroEcht/V2Zwilling comme dans c2 ; « Für Fachleute » masqué si concept:v2_zwilling_reel_1219 AN ; dates TT.MM.JJJJ ; 1 lookbehind retiré du banc. fichenIndex +1 clé à la main (+1/0/0). RELU-OK K-REVUE-2. Bancs en UTC+Berlin, 0 refus : kontinuitaet-c3-1219 19/19, kontinuitaet-experte-1219 28/28, kontinuitaet-experte-1219-chromium 4/4 (BANK_AUSSCHLUSS, readdir gardé). Build factice 0/0. Épinglés 0 ligne. lot_fini CONTROLE-OK → **reprise c2-kontinuitaet-experte 552a36ae5a / f4e5968ca5 = RÉCUPÉRÉE ici** · schalterManifest à régénérer (scripts C).
- C3 17:51Z EXCLU c3/verdicts-a9-1219 76d2071abf — c'est une BRANCHE DE BUS : A9 ne pouvait pas pousser sur reprise/plan-1217, et ses commits propres (hors bus et hors train) ne touchent que docs/plan-1217/compte3/verdicts/A9.md et controle/FILE-PROD.tsv. Rien n'est perdu (vérifié par COORD3 par blob id, sans lire de contenu) : A9.md = blob du bus ; scripts/allumage-1218/allumer.mjs + allumer.test.mjs = mêmes blobs dans le bus ET dans c3/train-essai-5 (@04bc9d095e) ; ses lignes FILE-PROD 01ef4407af, e3aba14c0c et 630eb37410 sont refaites par COORD2 sur le bus (n°31/n°34). Seule la ligne c3/croisement-bestand-r48-1219 36e0608add (A9, 13:57Z, CONTROLE-OK, sans migration) manque au FILE-PROD du bus → BESOIN COORD2 : l'inscrire (lot déjà dans l'essai via le train 4). Ne pas fusionner cette branche dans un train applicatif (elle tirerait 196 fichiers du bus).
- C3 18:02Z PRÊT (train 5, correctif) c3/croisement-r9-r4-1219 @6854d156e1 (K-R9R4-PAIE) — en avant sur 01ef4407af ; coupe la chaîne SignalMarken → teamNamen.js → supabase.js → backendFlag → paie (graphe : 39 cibles paie → 0) ; noms par la RPC existante team_namen_lesen via la porte V2 (appTor), repli « eine Person » ; un MA ne l'appelle jamais ; tout sous la clé K-R4 (AUS identique) ; lernen-1219-pglite.test.js retiré (NON PROUVÉ/EXCLU, écrit dans la fiche). RELU-OK K-REVUE-2. Bancs sur train5+correctif en UTC+Berlin, 0 refus : keine-paie 585/585, reinheit 3/3, reinheit-paie 7/7, lernen 21/21, lernen-ecran 12/12. lot_fini CONTROLE-OK (base caf66bc093, 19 commits ; migrations 20261219680000_v2_lektion.sql et 20261219681900_v2_signal_kreislauf_1219.sql à appliquer par COORD2). **680000 = NON PROUVÉ** jusqu'au banc statique (K-STATIQUE-LEKTION, décision c) · fichenIndex ET schalterManifest à régénérer (scripts C).
- C3 18:25Z PRÊT (train 5, ordre n°42) c3/rouges-essai-a-recup-1219 @22995acc2a (K-INVENTAIRE-40) — 1 commit sur l'essai 8246c9bf7d, 4 bancs repris (prognose-echt l.214, nachweis 15/15, zulaessigkeit 19/19, versprechen 10/10), aucune ligne d'app ; lot_fini CONTROLE-OK ; relecture K-REVUE-2 en cours (un défaut = correctif en avant).
- C3 18:25Z PRÊT (train 5, ordre n°42) c3/szenarien-echt-1219 @6f507374f6 (K-EMPREINTES-2) — banc ② en avant calculé, 27/27 ; lot_fini CONTROLE-OK ; relecture K-REVUE-3 en cours.
- C3 18:25Z PRÊT (train 5) c3/lage-1219 @f5b5fcd9b3 (K-EMPREINTES-2) — banc lage-komplett-aus en avant calculé, 10/10 ; lot_fini CONTROLE-OK (COORD3) ; relecture K-REVUE-3 en cours.
- C3 18:25Z PRÊT (train 5) c3/r5-domaenen-1219 @adea716a35 (K-EMPREINTES-2) — banc domaenen-alle ① en avant calculé, 23/23 ; lot_fini CONTROLE-OK (COORD3) ; relecture K-REVUE-3 en cours.
- C3 18:25Z PRÊT (train 5, ordre n°42) c3/info-wert-1219 @bc51e58b8c (K-ZIEL-HAUS ①) — infoWert passe par « suche » (défaut zielSuche, AUS identique) ; ziel-haus 12/12, info-wert 12/12 ; lot_fini CONTROLE-OK ; relecture K-REVUE-4.
- C3 18:25Z PRÊT (train 5, ordre n°42) c3/empreintes-calculees-1219 @3753e71940 (K-ZIEL-HAUS ②) — référence lageVoll de aus-octet-global en avant calculé (5 lots, 13 blocs, liste fermée) ; 15/15 ; lot_fini CONTROLE-OK ; relecture K-REVUE-4.
- C3 18:25Z PRÊT (train 5, ordre n°42) c3/recup-oublis-2-1219 @527be94ac4 (A1, ordre n°38) — liste-codiert-getestet, RELECTURE-POSE-N.md, langsam-c1 9/9 ; le reste REMPLACÉE ou EXCLU avec preuve ; lot_fini CONTROLE-OK ; relecture K-REVUE-4.
- C3 18:25Z PRÊT (train 5, correctif) c3/croisement-r9-r4-1219 @d56cab731a (K-STATIQUE-LEKTION) — remplace @6854d156e1 : bancs SQL STATIQUES de 20261219680000_v2_lektion (17/17) et 20261219681900 kreislauf (16/16), UTC + Berlin, contre-épreuves par mutation ; exécution SQL non prouvée (décision c) ; lot_fini CONTROLE-OK (COORD3) ; relecture K-REVUE-2 en cours.
- C3 18:25Z EXCLU c3/experte-codes-1219 @530547d56f — REMPLACÉE : lignes et en-tête par 46ed547357 (train 5), Experte par 320835c3a2 + 97862c5632 (essai) ; preuve fonctionnelle K-INVENTAIRE-40 ; réserve « ohne_id_null seule » en arbitrage.
- C3 18:25Z EXCLU c3/rouges-essai-a-1219 @5bb8f167b0 — REMPLACÉE : 2 fichiers par 5489673dde (essai) ; les 4 bancs utiles sont repris sur c3/rouges-essai-a-recup-1219 (train 5).
- C3 18:48Z PRÊT (train 5) c3/l3-version-1219 @053564a1ea (K-L3-VERSION) — RELU-OK K-REVUE-2 ; 1 commit sur l'essai 8246c9bf7d, 0 ligne d'app ; MIGRATION 20261219506301_v2_erinnerung_version_server à appliquer HORS ORDRE (après 20261218520000 L3 ; aucune migration plus récente ne touche ces fonctions ni les tables lues) ; clé fix:v2_erinnerung_version_1219 (AUS par défaut, fiche) ; banc SQL statique 39/39 UTC + Berlin, 27 mutations rouges ; exécution SQL non prouvée (décision c) ; lot_fini CONTROLE-OK ; fichenIndex ET schalterManifest à régénérer (scripts C).
