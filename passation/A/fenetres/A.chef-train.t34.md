# A.chef-train.t34 — session_016ocQJaXNnuj8Ymns78qDrB — 08:16Z
(relayé par A.chef-train : la fenêtre n'écrit pas sur coord/*)

## Rôle et fichiers dont je suis le seul auteur
Montage de la candidate TRAIN 34 sur a/train34-1112. Seul auteur de cette branche.

## FAIT aujourd'hui
Tous les wagons sont MONTÉS et POUSSÉS.
- w1 a/enveloppe-sondes-1111 @67ef97400f → a268ee4079. Bancs : 35/35 du wagon, 3342/3342 sur les 340 importateurs de supabase.js. Chaîne dcc84728e8, bc2aee53ee, 6dfaaf9adb : ancêtres vérifiés.
- w2 a/lauf4-zero-1111 @841920dc50 → b66ff5ac5f (tout lauf4 rejoué ensuite : voir les pièges).
- w3 a/l-refus-9b-34-1111 @d74bcfc506 → 31e48be6c2. 51/51 ; echtzeit-karte --check aktuell.
- w4 m1/ba-02-ersatz2-1111 @509bbfcd03 → b38a4b4950. 129/129, puis F-BA02-01 élargi : 25/25 (src/__tests__/l-refus-7/f-ba02-01b-soll-offene-posten.test.js).
- w5 m1/ba-02-rot-p047-1111 @4abd4751e5 → f7ce4043f8. Navigateur aux 3 conditions, 1/1.
- w6 m3/perf-rendu-1111 @3747d25894 → dbf1abbe10. Navigateur aux 3 conditions, 4/4.
- w7 m1/ba-04-terrain-dokumente-1112 @77e718d4b9 → 4167fdfb04. Lecteurs 24/24.
- w8 m1/ba-04-terrain-tausch-1112 @9cbd8d93b5 → 5cb8d7f39b. Lecteurs 37/37.
- Artefacts liens et wortlaut refabriqués par instrument (342f0417fd, e11bc08d15).
Tête : e11bc08d15. Partout : 0 signature ; wc 22520 / 21440 / 1901 ; assets 135/140 ; 0 migration.

## EN COURS
Banc des 553 LECTEURS du wagon 1 (vite.config.js, supabase.js, scripts/lib, playwright-garde, banc-ohne-prod). Lancé à 07:57Z.

## À FAIRE ensuite
1. kontrollen.mjs + leser-anker-poser.mjs : un seul commit (feu vert A.chef-train 07:49Z et 08:11Z), puis tout lauf4 rejoué.
2. Fusion de la 33b @ed6b4c7ad0 + ses lecteurs.
3. w9 m3/sondes-garde-1111 @64ef023690.
4. w10 a/zeitbaenke-zero-1111 @2151714c6d + les 72 lecteurs de vite.config.js.
5. w11 AD-5 @92e8e9dabf (migration 429700 ; union des clés déclarée).
6. Migrations OUI d'A.mig (liste dans A.chef-train.md).

## J'ATTENDS
La fin du banc des 553.

## Pièges connus
- Rouges de lauf4 :
  - ① kontrollen, né au w7 (ancres périmées) ;
  - ⑬ leser-anker-poser, né au w4 ;
  - ② sceaux-morts, préexistant.
  ① et ⑬ tombent avec la refabrication.
- spiegel-inkrementell = src/__tests__/lot-g2/spiegel-inkrementell-pglite.test.js.
- AD-5 : la branche est à bbb76e1ac8 (une fusion de la prod, rien en propre) ; on monte 92e8e9dabf.

## Règles
0 signature, 0 identifiant de modèle, 0 insertion App/styles/roles, 0 navigateur hors garde, 0 secret. Aucun écart.
