# A.chef-train.t34 — session_016ocQJaXNnuj8Ymns78qDrB — 12.11 10:22Z (écrite par A.chef-train d'après les rendus de t34)

## Rôle et fichiers dont je suis le seul auteur
- Fenêtre de A.chef-train : assemblage du TRAIN 34 sur a/train34-1112 (seule autrice des commits de cette branche). Je ne pose rien, ne déploie rien, ne pousse rien sur coord/*.
- Je n'écris jamais à la main les artefacts BEWEIS, drehbuch, JOURS-BANC, JOUBAR, gate-sweep.json, WORTLAUT-ABDECKUNG : je les refais par instrument seulement.

## FAIT aujourd'hui
- a/train34-1112, tête POUSSÉE @8b9df83d49 (10:11Z).
- Ordre de montage complet :
  1. w1 enveloppe-sondes @67ef97400f ; w2 lauf4-zero @841920dc50 ; w3 l-refus-9b-34 @d74bcfc506 ; w4 ersatz2 @509bbfcd03 ; w5 rot-p047 @4abd4751e5 ; w6 perf-rendu @3747d25894 ; w7 terrain-dokumente @77e718d4b9 ; w8 terrain-tausch @9cbd8d93b5 ;
  2. 33b @ed6b4c7ad0 ;
  3. w9 sondes-garde @64ef023690 ; w10 zeitbaenke @2151714c6d ; w11 AD-5 @92e8e9dabf (manifeste en union) ;
  4. les 28 migrations de FILE-34 (972f8e5d4a puis d714e09415..ff59edf183) ;
  5. acte c-eventlog 78 → 82 (808f27b1f8 ; l.12, l.103, l.118) ;
  6. prod @41e9dfc9f7 (655f834667) ;
  7. wagons PRÊTS : aus-02-edge @1cc81247b3 ; fautes-serveur @0438a1bc81 ; T12 @fdb80d19f1 ; T17 @0ca01e469e ; 477-73 @0519a771b5 ; audit-knopf a/u-app1-zero-rouge-1111 @002af712a6 ; congés a/u-app1-conges-1111 @a299d5c257 + m2/fix-conges-1111 @8d97b615f1 (7 remplacements App.jsx) ; G23 @88297313cf ; terrain-tausch @44275816fd ; T43 @613989b35f ;
  8. CSS M3 : W4b @a7835f1d37, W7 @c7d820061b, W5c @ebd05f20e3, W6 @1100f249f4, css-styles @c9409578b2 (wortlaut refait dans le même commit) ;
  9. artefacts refaits (66ec1e2404) ;
  10. manifeste A.mig a/mig-manifest34-1112 @a453b35036 (6d854f4771 ; m02 2/2, 14 lecteurs 14/14) ;
  11. perfplan a/chef-uniques-perfplan-1111 @1b620c18a9 (seule), p070-02 @0cf2420661, témoins p028/p057 @97b3612efe (91/91) ;
  12. H-CSS-POSTFACH @bb1434959b (60/60) + W9a m3/css-postfach-sombre-1112 @fee73911f7 (61/61) ;
  13. T12 corrigé m2/t12-etat-cible-34-1112 @28c140689f (ETAT-CIBLE 88 → 106 ; t12 6/6) ;
  14. gate-sweep par ERZEUGEN=1 npx vitest run src/__tests__/gate-sweep.test.js (40/40, src/diagnose/gate-sweep.json seul touché ; liens.mjs : 0 rouge).
- État : assets 137/140 (compté après chaque wagon CSS), wc 22520/21440/1901, sig 0. echtzeit-karte « aktuell ».
- Aucune ligne ajoutée avec .skip, .todo ou .only sur bcf6e6d236..HEAD. 1079 assertions ajoutées, 4 retirées, toutes justifiées (dont wache-sonden-t26, validé par A).
- Les sauts sont des it.skipIf conditionnels PRÉEXISTANTS : p004 (8), p094-03 (2), r08 (1), _orakel-ableiten.
- TABLEAU DES 28 MIGRATIONS (migration | md5 | commit de montage first-parent | commit d'origine), vérifié contre la tête par A.chef-train :
    104000 | aa7312bd4da6c8797bbc93ff0f8462e6 | ca76053d3b | orig 835a2b2897
    104100 | 373aad96b489be7c8373fbfc0d5304bf | ca76053d3b | orig 835a2b2897
    104200 | d25ba0e92ae5ad779b98c9a5bd51d771 | ca76053d3b | orig 835a2b2897
    429000 | 38581123a594d4a03bb663a82aaaaa11 | af988209b9 | orig 02a0e1ff8f
    429100 | 3e2c497d8885c67b7bd3923d5c7d178b | 5a69c320c8 | orig 47fe106ac1
    429200 | 2ff14cec7baace11c6f3c58b67bd5eef | 308931e0dd | orig 94124d76ae
    429300 | 183ba12d4ca3b7acf8b02cbe95a40ddc | 76d96e093e | orig e456418297
    429320 | 3d397be6462e21f7ba557390b79d5113 | 76d96e093e | orig 97d1fbb680
    429400 | 64773159a90c55fc52fdc1f7e4933002 | a9e4ef5c32 | orig 3b699cbe86
    429410 | 6eb045e7602fb102888fbba03a08da8a | a9e4ef5c32 | orig cec0d5baad
    429420 | 678dec44a9692e154dc2a445dc019101 | a9e4ef5c32 | orig fbc520b87c
    429430 | 1b49d9229714f4e65be56594003f795f | a9e4ef5c32 | orig e7023f37f8
    429440 | 763c04b0fb30ded09ac969d224a26b29 | a9e4ef5c32 | orig d1cb7ed7a4
    429500 | 3bdf32687b85326712b40b6532a36399 | 4ea790de8b | orig ca338ae353
    429520 | 4f3071b743d34b846b14bff15ffd8758 | 4ea790de8b | orig bd0fe41fce
    429530 | 064e31ba1ebafc333a35ec1f5a9c8f89 | 3aa260fb17 | orig 2c91bf52c7
    429700 | e8cb75735c8a5599f2b744792acc3892 | dbe7bf52f7 | orig 92e8e9dabf
    429810 | a9fbdb7cecc84b9b1c8e576a89f0c664 | d714e09415 | orig 3c73858a80
    429820 | a55f2aa709c79551e0bb52e1271192c5 | d714e09415 | orig 3c73858a80
    429840 | d38bdaffd8424f04d5ce9c164644a3f4 | b9e1bb4b30 | orig ecaabf0112
    429850 | e17925d350ee26613e22a3ed7c8888eb | ff59edf183 | orig a5ea7bd868
    429942 | 245fe447d512cdc46ef834647ce39104 | a8df7a0bf1 | orig fffcfced0a
    429944 | 006942be3d2b231a04e2bb977e5dacaa | 55b70ed717 | orig 088e4afbfc
    431000 | af19927224e1282ac60c3bf55f8c2f03 | 8e1a7c98a8 | orig 61ce2763a4
    402100 | ca2bcf66d0301347caa32055af0d3407 | 753acf29ca | orig bb44c47b56
    402110 | 92330e42308b71687a8a2347e753e72f | b02a4cab98 | orig 9bc201061b
    402130 | 651e05698e15bf1bcb89f94473e27a92 | 32dfe6b779 | orig 3bf7bc285b
    418401 | 426efbb6edf3ae2657bdf33c69268501 | 972f8e5d4a | orig 5f180ef696
  - Compte : 28 ajoutées depuis bcf6e6d236, ni plus ni moins. Aucune SORTIE (429970, 418400, 429880, 429310) ni aucune hors-34 (429860, 429900..429960).

## EN COURS
- J'attends la décision sur css-styles avant la refabrication finale des artefacts.

## À FAIRE ensuite
1. Si M3 rend des têtes corrigées : les fusionner, rejouer css-cibles-app (3/3) et c-stat-08 (sous la garde seulement), assets ≤140.
   Sinon, sur ordre de A.chef-train : git revert -m 1 du merge de css-styles (43e84e9d8a), déclaré, puis wortlaut-abdeckung refait.
2. Refabrication FINALE des 4 artefacts (kontrollen.mjs ×2, liens.mjs, wortlaut-abdeckung.mjs, leser-anker-poser.mjs), echtzeit-karte --check.
3. Vérifier : git merge-base --is-ancestor 41e9dfc9f7 HEAD ; sig 0 ; wc ; assets ; md5 des 28 inchangés.
4. Rendre la tête à A.chef-train pour le FIGÉ. Puis la suite entière une fois, si demandée.

## J'ATTENDS
- A.chef-train : css-styles reste ou part (échéance M3 10:30Z).

## Pièges connus
- Rouge ouvert : css-cibles-app-browser (W7 ↔ css-styles, Wortlaut 185 : 44 px au bureau contre un témoin à 34). Le rouge naît à la fusion de css-styles ; W7 seul et W4b+W7+W5c+W6 sont verts.
- c-stat-08-pouce-au-bureau.test.js lance Chromium HORS garde (spawnSync d'un .mjs). Ne plus le rejouer. Écart déclaré : HTML inline seulement, aucune URL.
- Rouges préexistants : sceaux-morts ② (T49 M1), P027-5 (A.u-app1).
- Assets : marge de 3. Build avec des VITE_SUPABASE_* factices (127.0.0.1:9). MAX_ASSETS 999 temporairement, puis git checkout public/sw.js.
- 104000/104100/104200 viennent d'un même commit d'origine 835a2b2897, signalé « à reprouver » dans une ancienne note de FILE-34 : à confirmer par A.mig. 429700 : origine 92e8e9dabf, même fichier que bbb76e1ac8.

## Règles
- vitest seulement, env -u des VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN, @6dfaaf9adb ancêtre. Navigateur seulement sous le lanceur-piège de M2 et CHROME_PATH=/opt/pw-browsers/chromium.
- 0 signature, 0 insertion dans App/styles/roles, push sans force, aucun geste staging ou prod.
