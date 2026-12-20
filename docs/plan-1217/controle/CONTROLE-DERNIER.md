# CONTRÔLE STRICT 2026-12-20T01:15Z — prod 437ee538df — essai 437ee538df

**Compteurs** : A1=0 · A2=4 · B1=62 · B2=46 · B3=0 · C1=0 · C2=0 · C3=0 · C4=0 · D=0

Chaque compteur doit tomber à 0. Toute ligne doit recevoir un propriétaire dans la ronde (REGISTRE-ZERO-OUBLI.tsv : branche, sha, verdict, par, heure).

### A1. BRANCHES SANS VERDICT (ni prod, ni essai, contenu absent de l'essai) — 0

### A2. VERDICTS PÉRIMÉS (la branche a bougé après son verdict) — 4
- c3/natif-bouchon-1219 8a836d5ea0 (+20) — verdict écrit pour un autre sha
- mz-chunks-1219 b1b1d19db2 (+1) — verdict écrit pour un autre sha
- selbst-a6-c2-1219 c78cfb7f0f (+1586) — verdict écrit pour un autre sha
- zwilling-vorrang-1219 4fefd5917e (+1) — verdict écrit pour un autre sha

### B1. PRÊT ANNONCÉS NI DANS L'ESSAI NI DANS LA PROD — 62
- 017e5c4185 K-BANCS-PROD-T5 : ohne-id-null-prod3-1219 adapté au train (choix A, D14 train : title retiré, infobu
- 04fa0f0810 K-GARDES-T6 : note, ordre des LIMITES (1 à 6)
- 0d742ce2ae K-HEUTE-BUERO : corrections de la relecture K-REVUE-5 (D1, D2, R4)
- 0d8e816178 C3 23:19Z PRÊT (train 6, après la pose du train 5) bancs-prod-t5 017e5c4185 (RELU-OK K-REVUE-2)
- 149d6e1334 K-R40 D3 : aucun montant quand rien n'est lu (D1) + prix observé invalide (R1)
- 2770d4c631 K-NATIF-GARDE : R3 (classe A lue d'abord dans l'arbre, réf en repli, sinon rouge) + note LIMITES R1 
- 296a92ec83 Merge commit 'cb39f6c937' into c3/train-essai-6
- 2a5dd0e412 K-CROISEMENT-R48-TEAM : les 2 clés manquantes dans pilot/plan.js (pilot-173-174 ① rouge dès la base 
- 3206f3ae4e K-GARDES-T6 : D3/D4 de K-REVUE-3 — constructor, getBuiltinModule, internes de Module ; 5e exception 
- 394ff534fb K-BANCS-PROD-T5 R3-bis : V2StadtSchicht l.51 sans Kennung promise sous concept:v2_ohne_id_null_1219 
- 396a09a250 C3 22:41Z PRÊT (HOTFIX PROD) ohne-id-null-prod3 2fc9b21219 + BESOIN COORD2 déploiement
- 3ec50e7b60 C3 19:44Z : PRÊT (train 5) lage 8875a6666e, r5-domaenen d44e7d1f71, szenarien-echt f300afd36c
- 418a35cde0 K-NATIF-GARDE (K-REVUE-3) : note D1 D2 R1 R2 R3 R4
- 48af32c93d C3 22:18Z PRÊT (HOTFIX PROD) ohne-id-null-prod2 be0b77c3a3 + BESOIN COORD2 déploiement
- 4a889a683c C3 22:12Z PRÊT (train 5) serveur-bouchon d65c47d3b2
- 4b71fa120c K-BANCS-PROD-T5 : bancs prod ohne-id-null adaptés au train 5 (choix A) + R3 Wochenplan
- 50093c2de2 Merge commit '9a092a610c' into c3/train-essai-6
- 530547d56f Merge remote-tracking branch 'origin/c3/lage-1219' into c3/experte-codes-1219
- 5503136bcb K-AUSF-ECHT (C3) : banc PGlite de l'écran d'exécution sur des dossiers RÉELLEMENT stockés — Ja / Nei
- 552a36ae5a Merge remote-tracking branch 'origin/reprise/pose-1218-m' into reprise/c2-kontinuitaet-experte-1219
- 56d6266fca K-NATIF-GARDE étape 2 (K-REVUE-4) : D1 aucun build écrit en mode bouchon, mode non transmis aux peti
- 583ad3309f C3 lot_fini pglite-ausschluss 9bfe54a671 CONTROLE-OK (K-GARDE-ABS n°48)
- 5bb8f167b0 K-ROUGES-ESSAI-A : lint no-sparse-arrays prognose-echt-1219 l.214 ([, ""] → [null, ""], même sens)
- 5efcba54d5 C3 20:12Z PRÊT garde-pglite cc7d56f9be (RELU-OK K-REVUE-3)
- 6092f53571 C3 19:21Z : PRÊT (train 5) css-feinschliff-essai eacbdbe39a
- 62b7c2e314 K-GARDES-T6 : note, R1 du RELU-OK — prod actuelle 2fc9b21219 (mesurée par K-REVUE-3 : 9 fichiers, VE
- 6b0675b762 C3 23:08Z TRAIN-PRÊT 5 c3/train-essai-5 437ee538df (n°57, n°59) + BESOIN COORD2
- 6b0d172f32 C3 22:05Z PRÊT (train 6) heute-buero 0d742ce2ae
- 6d14f7d8cb K-BANCS-PROD-T5 (ajout COORD3) : selbst-lesen-ecran-1219, avant = arbre moins liste fermée (plus de 
- 6da30303d1 K-R40 D3 : kosten.offen null sans entrée (D2)
- 76d2071abf COMPTE3 A9 : lot_fini (outil commun) CONTROLE-OK X1 c3/croisement-r48-mz01-1219 630eb37410
- 7b9dc25b17 I171b : index-chaine-h §6 — tête bougée pendant le lot (d3e69bbf24) : 26/37 branches dedans, mesure 
- 7c673760e5 K-HEUTE-BUERO (D9) : Heute proactif côté bureau, concept:v2_heute_buero_1219 (AUS)
- 80d51cdb00 C3 23:33Z PRÊT (train 6, après la pose du train 5) bancs-prod-t5 394ff534fb (RELU-OK K-REVUE-2 R3-bi
- 8b43b78dcb Merge remote-tracking branch 'origin/c3/pglite-ausschluss-1219' into c3/train-essai-6
- 8ed1bf9e50 K-NATIF-GARDE : outil — build() de vite importé et CLI vite.js build (trous du pré-grep), scripts la
- 927a36d24d K-SERVEUR-BOUCHON : D3 (K-REVUE-3 n°60) — identifiant du bouchon pour un spez absolu
- 94c300b90d C3 23:38Z PRÊT (train 6, après la pose du train 5) bancs-prod-t5 a5ce311629 (RELU-OK K-REVUE-2 warum
- 96598a8071 K-NATIF-GARDE : D8 — le ChildProcess d'un refus porte des tubes vides puis « close » (comme un ENOEN
- 9a092a610c K-GARDES-T6 : R9, exception exacte importOhnePaie (décision COORD3 23:07Z), banc VERT sur prod et tr
- 9e32d04308 Merge commit '62b7c2e314' into c3/train-essai-6
- a0457281a0 F10 : sachbearbeitung = Vorschlag rôle par rôle (COORD3 21:29Z) ; banc menu vivant
- a0afd19205 n°52 (K-SERVEUR-BOUCHON) RÈGLE NATIF (ii) : optimiseur de dépendances éteint et prouvé ; mutant R8 p
- a5ce311629 K-BANCS-PROD-T5 : warum-1218, Teile.jsx moins une liste fermée (ohne-marke et feinschliff ajoutés, b
- a7ac50fdee K-R40 D3 : prix de la nuit 55 € (simuliert), alerte à 70 € (R19)
- ac91025989 K-NATIF-GARDE étape 2 : pré-grep de l'outil aligné sur la règle NATIF (COORD3 22:22Z) ; note
- b3a2505dab C3 20:50Z PRÊT HOTFIX PROD ab9812d3d4 + train 5 474e0944c4 (hotfix J) + train 5 r5-domaenen 4dc2b528
- b7684880d0 I22 (C) BESOIN COMPTE 1 : patch zielUebung.js → sucheFuer() (+ patch du banc ziel-haus-1219)
- be58dab065 C3 00:11Z PRÊT (train 6) gardes-t6 62b7c2e314 (RELU-OK K-REVUE-3 liste blanche D1-D6) + lot_fini
- bee56ce2e5 C3 20:24Z PRÊT mz01-kompl b2db948eae (RELU-OK K-REVUE-2) + lot_fini
- c1e6e6bb22 C3 19:16Z : PRÊT (train 5) bancs-l204-experte c7c0dac899
- c24904d6e1 V2 · vérification après prod R2 (ordre COORD) : node scripts/nachprod-r2/nachprod-r2.mjs --prod <sha
- cb39f6c937 K-BANCS-PROD-T5 : ecrans-echt-1218 (Teile.jsx moins la liste fermée ohne-marke) + commentaire appSta
- cdf7a6d1b6 C3 20:04Z PRÊT train5-rouges 24b84e6d49 + lot_fini garde-pglite cc7d56f9be, pglite-ausschluss 3a3fde
- d2320c146f C3 00:16Z PRÊT (train 6, après la pose du train 5) bancs-prod-t5 cb39f6c937 (RELU-OK K-REVUE-5, NOUV
- d46bd5d6ee C3 19:27Z : PRÊT (train 5) garde-pglite 0245c5a554 + lot_fini bancs-r1r2 85bc01586d
- d62b763642 C3 19:24Z : n°47.1 — 10 PRÊT régularisés dans PRETS.md (étaient dans MESSAGES-C3 seul)
- dbd79f7f01 K-NATIF-GARDE (K-REVUE-3 22:31Z) : D3 CLI vite avec path.join, D4 scan du serveur vite (refus prouvé
- e2b09033a7 C3 22:36Z PRÊT (train 5) trous-fils 7c292e4a93 ; lot_fini trous-fils et serveur-bouchon a0afd19205
- f41055f751 C3 19:15Z : PRÊT (train 5) k-garde-abs 5573209ec6
- f4e5968ca5 C2-KONTINUITAET-EXPERTE (F38 = P-D de AUDIT-09-10) : clé concept:v2_kontinuitaet_experte_1219 AUS — 
- feaf66ab5b C3 19:35Z : lot_fini train5-rouges 24b84e6d49

### B2. VERDICT « LIVRER » PAS ENCORE DANS L'ESSAI — 46
- c3/ausf-echt-1219 5503136bcb (+5)
- c3/bancs-prod-t5-1219 cb39f6c937 (+6)
- c3/experte-codes-1219 530547d56f (+2)
- c3/f10-erstes-bild-1219 a0457281a0 (+2)
- c3/gardes-t6-1219 62b7c2e314 (+11)
- c3/heute-buero-1219 0d742ce2ae (+2)
- c3/natif-garde-1219 2770d4c631 (+11)
- c3/r40-nachtpreis-1219 6da30303d1 (+3)
- c3/rebase-nachprod-r2-1219 c24904d6e1 (+1)
- c3/rouges-essai-a-1219 5bb8f167b0 (+4)
- c3/serveur-bouchon-1219 fde1de9d93 (+9)
- c3/train-essai-6 296a92ec83 (+28)
- c3/verdicts-a9-1219 76d2071abf (+1626)
- c2-audit-final-reste-1219 eb48733dba (+2)
- c2-b21-1219 a323c31add (+1)
- c2-besoins-audit-final-1219 1c7b0cad03 (+5)
- c2-fiches-pose-n-1219 b447f18723 (+3)
- c2-kontinuitaet-experte-1219 552a36ae5a (+1)
- c2-langsam-c1-1219 a585afb311 (+2)
- c2-langsam-geteilt-1219 079fae2820 (+5)
- c2-langue-patches-1219 d032535807 (+2)
- c2-patchs-js-1219 9822f93cfb (+5)
- c2-patchs-langsam-1219 2afa5af7ce (+4)
- c2-petits-correctifs-1219 b7684880d0 (+14)
- c2-raccords-c1-1219 9c68d4e0bc (+1)
- c2-relecture-pose-n-1219 0697a99276 (+1)
- c2-rueckweg-fiches-1219 642784811d (+2)
- c2-saut-m-vers-n-1219 68b2b68a71 (+3)
- c2-seul-403-relance-n2-1219c 4fd7345187 (+2)
- c2-seul-403-relance-n2-1219c-39 63ff77d453 (+1)
- c2-seul-bancs-sans-paie-1219-c 6f82efcdf1 (+1)
- c2-seul-bancs-sans-paie-1219-d bc7b2e7c0c (+1)
- c2-seul-empreintes-1219 8103a0b46b (+4)
- c2-seul-faux-vert-a61-1219 f3a846edb8 (+4)
- c2-seul-filtre-pupitre-perf-1219 a5b30e1e3b (+2)
- c2-seul-recette-an-1219 b1a5d44730 (+75)
- c2-seul-sicht-1218-1219 6a4fac93ea (+1)
- c2-seul-sicht-ma-nur-ich-prod-1219 cd0879dc71 (+4)
- c2-seul-sicht-ma-nur-ich-prod-1219b 93fc1e247c (+5)
- c2-seul-warum-liste-karte-1219 ae0b1acbc7 (+2)
- c2-seul-wochen-ordnung-1219 281ec5546c (+2)
- c2-seul-wochen-ordnung-1219b 5d6a3e7612 (+1)
- c2-seul-zugang-parse-1219 8e8ca85ed3 (+1)
- planspiel2-hotfix-final-1219 0fb6eacd32 (+2)
- terrain-klick-r2-1219 1821246d4b (+2)
- v2-raccord-ma-recette-1218 70b925367d (+3)

### B3. PASSAGE ESSAI → PROD : l'essai a 0 commits que la prod n'a pas ; la prod a 0 commits que l'essai n'a pas (doit être 0 avant la pose n)

### C. CLÉS — NON CONTRÔLÉ (pas de lecture base)

### C4. CLÉS « Empfehlung: an » SEULEMENT DANS L'ESSAI (attendent la pose n) — 0

### D. MIGRATIONS — NON CONTRÔLÉ (pas de lecture base)
