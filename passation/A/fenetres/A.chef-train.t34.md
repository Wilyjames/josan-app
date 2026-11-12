# A.chef-train.t34 — session_016ocQJaXNnuj8Ymns78qDrB — 12.11 12:06Z (écrite par A.chef-train d'après les rendus de t34)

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
- Commits de montage, first-parent (61 depuis bcf6e6d236), au format « branche → @wagon » :
  - 1 à 16 : a268ee4079 w1 → b66ff5ac5f w2 → 31e48be6c2 w3 → b38a4b4950 w4 → f7ce4043f8 w5 → dbf1abbe10 w6 → 342f0417fd artefacts → 4167fdfb04 w7 → 5cb8d7f39b w8 → e11bc08d15 et f5aaecb33d artefacts → 618631bf86 33b → ef68b8ae51 w9 → 08c7410281 w10 → dbe7bf52f7 w11 AD-5 → 8304524a08 artefacts ;
  - migrations : af988209b9 429000 @5a567866c6 · 5a69c320c8 429100 @0b96553d61 · 308931e0dd 429200 @75910319af · 76d96e093e 429300+320 @03933ede55 · a9e4ef5c32 429400-440 @5e27fe2b12 · 4ea790de8b 429500/520 @474a9ea73d · 3aa260fb17 429530 @6c81bd6d46 · a8df7a0bf1 429942 @c5e15d9126 · 55b70ed717 429944 @c1656db9cb · 8e1a7c98a8 431000 @5d85b82050 · 753acf29ca 402100 @bb44c47b56 · ca76053d3b lot D @5b2d23f266 · b02a4cab98 402110 @146762e693 · 32dfe6b779 402130 @3bf7bc285b · 972f8e5d4a 418401 @f81465d51f · d714e09415 429810+820 @a2fd8ef4bf · b9e1bb4b30 429840 @363f3fca20 · ff59edf183 429850 @1036b9d340 ;
  - puis : 808f27b1f8 acte c-eventlog → 655f834667 prod → 60b58ffb77 aus-02-edge → 698c00ffbe fautes-serveur → 46f2860fa0 T12 → d36e810b4b T17 → d011d76490 477-73 → 922399afed audit-knopf → 2957a3a670 et 66fb32c44d congés → 0d0ddcd42a G23 → ba7c8daefb terrain-tausch → d623f6103f T43 → 126471d01e W4b → 53047a8d97 W7 → 1d7b68b190 W5c → 764336cf12 W6 → 43e84e9d8a css-styles → 66ec1e2404 artefacts → 6d854f4771 manifeste → 6e4d612157 perfplan → 12a49e7159 p070-02 → dce4e2e9b2 p028/57 → 7357e7a85d Postfach → b783ba00da W9a → dda460c03f T12 corrigé → 8b9df83d49 gate-sweep.
- EXCLUS :
  - m3/perf-plan-1111 et m3/perf-double-1111 ;
  - a/t21-1112 @ecc2f8daef (a453 couvre T21) ;
  - les SORTIES 429970, 418400, 429880, 429310 ;
  - hors 34 : 429860 et 429900-429960 ;
  - conf2 418430, T41 402150, u-app3-h (vont au 35).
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
- FIGÉ a/train34-1112 @35505011a903c672c5af6e0826e59adc9f59b972, poussé ; local = distant ; 0 commit non poussé ; sig 0 et identifiant de modèle 0 sur bcf6e6d236..HEAD. OUI final d'A.mig à 10:29Z.
- SUITE ENTIÈRE par LISTE POSITIVE : 7203 fichiers non navigateur (filtre transitif, 178 navigateur écartés) ; 19 lots de 400, plus un lot ZEITBAENKE de 29 ; ~3 min 20 par lot. Témoin : aucun dist de banc navigateur ; hook-dist-factice-* écarté nommément (banc du hook, sans navigateur).
  - lauf4 (228 fichiers) : 10 rouges. 1 déjà rouge en prod (sceaux-morts ②) ; 2 neufs, levés par instrument (kontrollen ① ancre 2026-11-26, liens ⑨) ; 7 dus au trou FAKTEN (invariant-refus-motif-plein, kontrollen-motif ④, g-reihe-vie-de-l-objet, rueckweg-im-passage, banc-kraftstoff-erinnern-veraltet, banc-kraftstoff-erinnern-zweites-onglet, lesung-portes).
  - lot-00 : 1 rouge, src/__tests__/agenten-datumfeld.test.jsx (cause à établir, mesure sur la prod demandée). lot-01 : 400/400.
  - Restent 17 lots à 12:04Z.
- Connus hors suite : k1676 (libellés), s-flotte-03 (429410 × monde ohne), rollen-inventar-wache ① (T37). Tous dans le paquet M2 (…j25k).

## À FAIRE ensuite
1. Finir la suite, puis la liste COMPLÈTE des rouges rangés par cause.
2. Fusions --no-ff, dans l'ordre : Sipo a/express-sipo425-1112 @148140c1e5 → rafale m2/ist-glocke-sammeln-1112 @2ea59353f2 → contrôle merge-base --is-ancestor 5c0d490e0d → notif-anon a/notif-anon-lib-1112 @fb10a623dd. Pré-vols : propres, 0 migration. Rejouer les lecteurs de chacun, compter les assets.
3. Branche M2 (FAKTEN, libellés, s-flotte-03, décision rollen-inventar) : la fusionner, lancer node scripts/v10/lauf4/kontrollen.mjs (sans drapeau, une fois), puis --pruefen, puis liens.mjs --plan, puis lauf4 complet, k1676, s-flotte-03, rollen-inventar.
4. Rendre la tête finale : A.chef-train fait relire les 28 md5 à A.mig (inchangés) et donne le GO à M2.

## J'ATTENDS
- M2 : branche FAKTEN + libellés + s-flotte-03, et décision rollen-inventar (a)/(b).

## Pièges connus
- --exclude est IGNORÉ (vite.config.js:198-200, exclude par projet). Toujours une liste positive.
- node/vitest reste MUET au-delà d'environ 2000 arguments (exit 249, sortie vide = faux vert). Lots de 400 à 1500 au plus.
- 43 bancs navigateur passent par des helpers (_welt.mjs, harnisch.mjs…) : filtre transitif.
- Rouge ouvert : css-cibles-app-browser (W7 ↔ css-styles, Wortlaut 185 : 44 px au bureau contre un témoin à 34). Le rouge naît à la fusion de css-styles ; W7 seul et W4b+W7+W5c+W6 sont verts.
- c-stat-08-pouce-au-bureau.test.js lance Chromium HORS garde (spawnSync d'un .mjs). Ne plus le rejouer. Écart déclaré : HTML inline seulement, aucune URL.
- Rouges préexistants : sceaux-morts ② (T49 M1), P027-5 (A.u-app1).
- dat-05 et les bancs *-perf-pglite déraillent sous charge : ZEITBAENKE, à jouer seuls. spiegel-inkrementell vit sous lot-g2, F-BA02-01 sous l-refus-7.
- Avant le FIGÉ : si la prod rebouge (origin/coord/train-ecrans-5), la refusionner.
- Assets : marge de 3. Build avec des VITE_SUPABASE_* factices (127.0.0.1:9). MAX_ASSETS 999 temporairement, puis git checkout public/sw.js.
- 104000/104100/104200 viennent d'un même commit d'origine 835a2b2897, signalé « à reprouver » dans une ancienne note de FILE-34 : à confirmer par A.mig. 429700 : origine 92e8e9dabf, même fichier que bbb76e1ac8.

## Règles
- vitest seulement, env -u des VITE_SUPABASE_* et de SUPABASE_ACCESS_TOKEN, @6dfaaf9adb ancêtre. Navigateur seulement sous le lanceur-piège de M2 et CHROME_PATH=/opt/pw-browsers/chromium.
- 0 signature, 0 insertion dans App/styles/roles, push sans force, aucun geste staging ou prod.
