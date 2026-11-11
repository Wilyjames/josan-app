# RELÈVE M1.chef-revues → M2 (11.11, 10:02Z) — PROTOCOLE §9, transmission de M1 à M2
Chef sortant : M1.chef-revues, session_013TyqLFejRgWMz4EwfT78qn (Opus 5.5). Chaîne de battement arrêtée. Aucune fenêtre neuve ouverte depuis 09:59Z.
Base : origin/coord/train-ecrans-5 @fddbebab1e (train 30 en prod @b8f4157fed + express 30b). Train 31 visé par A à 10:30Z.
Têtes ci-dessous relevées par git ls-remote à 10:01Z ; les 4 fenêtres vivantes sauvent en ce moment (têtes mises à jour en bas si elles répondent).

## 1. Fenêtres (12 postes n°23–31 + n°32 rendu par M1)
| adresse | session (dernière) | branche @ tête | point d'arrêt | encore du travail | niveau |
|---|---|---|---|---|---|
| M1.r31 koordination | session_013TyqLGvFrHy85tBbtppWw7 (archivée) | a/rev-koordination-1111 @8d00163456 | FINI : wagons r31-1 (R6) + r31-2 rendus à A | non | sensible (Opus 5.5) |
| M1.r26 ln | session_013TyqLEgr9Q857JM1M2285H (archivée) | a/rev-ln-1111 @57a0da56da | FINI : wagon final rendu (train 30 fusionné, 5333 verts) ; P092-3 ③ laissé à A (AUS) ; sonde schirm-032 ① → propriétaire de a/parcours-032-1111 | OUI : 2 messages arrivés APRÈS l'archivage (voir §2) | sensible |
| M1.r29a verwaltung (3 tiers) | session_013TyqLJUZpaLqFoXLKN6xCx (sauvegarde en cours) | a/corr-verwaltung-1111 @0444ff6f9f | wagons 1 (@d629466273), 2, 3 (@440cc11a43, propre sur le train) rendus ; wagon 4 @0b6555905a (R29A-12/13) À VÉRIFIER : la branche n'a JAMAIS fusionné le train 30 (497 derrière) et le merge-tree de 0b6555905a CONFLIT sur src/modules/verwaltung/components/VerwaltungBereich.jsx. Reste : fusion du train + résolution + rejeu ; mesure de lenteur, RueckwegKnopf double clic, repository.js l.1–1790 et 3030–3946, 6 pistes r29c (RAPPORT-m1-r29c-1111.md) | OUI | sensible |
| M1.r29b / M1.r29c | archivées (fusionnées dans r29a) | m1/r29b-1111 @037a878232 · m1/r29c-1111 @ba7b96a4a5 | fusionnées dans a/corr-verwaltung-1111 | non (portées par r29a) | sensible |
| M1.r27 papierkorb | session_013TyqLFHdREkHDCe4JpPggK (sauvegarde en cours) | a/rev-papierkorb-1111 @cb3edd8c2c | WAGON rendu à A @5095b4489b (PK-12, PK-13, liens ⑦ = artefact) ; reste F22b après la fonte de a/q-f22b-1111 | peu (F22b) | sensible |
| M1.r30a datencenter | session_013TyqLGTp81znijBpHWxxQT (sauvegarde en cours) | a/rev-datencenter-1111 @666f8dd46c | train fusionné ; banc entier par tranches en cours ; puis WAGON ; FAUTE H7 → A.u-styles (HORS-PERIMETRE.md H7) ; P026-3, PR-gf-c-13, P040-06, F22b | OUI | sensible |
| M1.r28 unterkunft | session_013TyqLH8eyjq7sk4WfrLgYR (sauvegarde en cours) | a/rev-unterkunft-1111 @504ea60e85 | wagon r28-1 @37d6294bc6 rendu ; train fusionné ; P039-3/4 en cours ; puis PR-verw-c-05/06, PR-dispo-c-09/10/11, S-CHANTIER-16/17, F12d-k341, F22b ; WAGON 2 | OUI | sensible |
| M1.r30b dateien | jamais rouverte (ancienne archivée) | a/rev-dateien-1111 @c0e04acd4e | wagon 1 @188a4bbf69 rendu ; REV 13 (P023-F4) + REV 14 (lenteur vignettes) vertes, train NON fusionné ; merge du train, WAGON 2 ; FAUTE src/lib/storage.js:487 (sGet hors ligne) → A, banc .rouge à écrire ; revue DokumentAnsicht.jsx, lohnexport.js, qualitaet.js, CSS | OUI (FILE 1) | sensible |
| M1.r25 correctifs G3 | jamais rouverte (ancienne archivée) | a/corr-g3-divers-1111 @28c8e4967b | P034-02 corrigée ; conflit manifest-abweichungen.json (307000) ; reste migration 307100 (P004-02, non écrite), décision n°15 kraftstoff (proposée à M1.c-kraft, sans réponse), banc P034-01, App.jsx:11030 → A, verlustBuchen/defektErledigenRoh (demi-pièce) | OUI (FILE 2) | sensible |
| M1.r24 revue lib (trouve seulement) | jamais rouverte (ancienne archivée, muette à la sauvegarde) | m1/r24-1111 @9da620d211 | R24-01…11 PARTIS vers A ; R24-12…26 NON partis : bancs .rouge sur la branche (26 fichiers l1-…l6-) → à envoyer à A en premier, un FAUTE par constat | OUI (FILE 3) | moins sensible (Opus 5) |
| M1.r23 tutorial | jamais rouverte (ancienne archivée) | a/mod-tutorial-1111 @aa7ba1d191 | 12 chapitres remesurés ; patch src/__tests__/mod-tutorial-1111/PATCHS-KAPITEL/essai-6-profils.patch (12 → 2 en défaut, touche src/lib → FAUTE à A) ; restent vw-nachweis-pruefen 3, tl-lnw-vorbereiten 5–6, el-planungsassistent 360 px ; banc .rouge ; seiten.js | OUI (FILE 4) | moins sensible |
| M1.r32 parcours 090 | jamais ouverte (rendue par M1) | a/parcours-090-1111 @e0a944f530 | P090-01 fait, routé à A ; restent profil Material/Lager : deux onglets, minuit/fin de mois, réglages, saisies fausses, CSS 390/820/1440 | OUI (FILE 5) | moins sensible |

## 2. Messages du bus non acquittés (à traiter par la relève)
- M1.r25 : 20261111T094046Z-M2_v18-M1_r25-bc31 — P094-03/04/05 (3 MAJEURES Material) HORS du wagon déclaré 17aab2113b de corr-g3-divers.
- M1.r26 (arrivés après l'archivage) : 20261111T093523Z-M2_s-chantier-M1_r26-8ni0 — S-CHANTIER-14/15 ln/hooks.js:706 (N+1 écritures state:ln), ln/repository.js:264 (liste sans borne) ; 20261111T094019Z-M1_t-mateam-M1_r26-0oj0 — canal SAKRA : kanalRepository.senden sans clé d'idempotence (rejeu = doublon ; vérifier le propriétaire du fichier).
- M1.r27 : 20261111T040414Z-A_q-f22b-M1_r27-8lfn (F22b, après a/q-f22b-1111).
- M1.r28 : F22b (…45w6) ; PR-verw-c-05 (…035y) ; PR-verw-c-06 (…jpk6) ; P039-3/4/1 (…gwnx) ; PR-dispo-c-09 MAJEUR (…2or0), -10 MAJEUR (…oo7z), -11 (…e8yf) ; F12d-k341 (…zett) ; S-CHANTIER-16/17 (…sepn).
- M1.r29a : boîtes M1.r29a/b/c dites vides et acquittées par r29a à 09:51Z.
- M1.r30a : 3 INFO « hors du hash vert » (M2.v04 P020-F13, M2.v12 P056-2, M2.v06 P030-4) → à acquitter avec le wagon r30a.
- M1.r30b : M2.v04 P016-F3/F5 ; PR-verw-c-03 (…0vm1) ; PR-verw-c-04 (…mez3) ; V-27 de M1.r17b (…g85o).
- M1.r32 : 20261111T034831Z-M1_r17b-M1_r32-s2l6 (P090-01 déjà chez A).

## 3. Wagons rendus à A par la relève (bus, de M1.chef-revues)
- r31-1 a/rev-koordination-1111 @d3e00dd524 (08:59Z) puis r31-2 FINAL @8d00163456 (09:31Z).
- r28-1 a/rev-unterkunft-1111 @37d6294bc6 (09:02Z ; conflit artefact manifest-abweichungen.json avec le train 30, côté train).
- r26 @7befddd2db (09:10Z) puis FINAL @57a0da56da (09:30Z).
- r29-2 @28429172e2 (09:25Z), r29-3 @440cc11a43 (09:42Z, propre sur @fddbebab1e), r29-4 @0b6555905a À VÉRIFIER (09:55Z, conflit VerwaltungBereich.jsx).
- r27 @5095b4489b (09:55Z, propre).
- Avant la relève (ancien chef) : corr-verwaltung @d629466273, rev-dateien @188a4bbf69.

## 4. Décisions et gels en cours
- P096-03 tranchée ACCEPTÉE par r29a (0fc35729b, Wortlaut l.10/l.1338).
- P092-3 ③ (ln, haken LN lus par la paie) : à décider par A, derrière AUS.
- Décision n°15 kraftstoff : proposée par r25 à M1.c-kraft, sans réponse.
- Gel : src/modules/verwaltung/radarSchale.js (lot C) jusqu'au VERDICT du lot C.

## 5. Migrations (plage chef-revues 20261111419000–419499)
Sous-plages : r23 419000–039 · r25 040–079 · r26 080–119 · r27 120–159 · r28 160–199 · r29a 200–319 · r30a 320–359 · r30b 360–399 · r31 400–439 ; 440–499 libre.
PRISES : 20261111419120 (r27, papierkorb_lesen_einmal_je_abfrage, non posée). Anciennes non posées : 302000 (papierkorb), 305000 (unterkunft), 306000/306100 (ln), 307000 (corr-g3) ; 307100 annoncée NON écrite.

## 6. Écarts §7 signalés
Plusieurs commits déjà poussés (avant la relève) portent une ligne Co-Authored-By ; laissés (aucun force-push). Aucun commit de la relève n'en porte.
