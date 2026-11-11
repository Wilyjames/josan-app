# RELEVE-M1.chef-lots (11.11, relève de 08:45Z)

Ancien chef : session_013TyqLGFrnBjU6cnPugBsRv (échoué, archivé par M1). Nouveau chef : M1.chef-lots (relève), coordinateur M1.
Quota : 3 fenêtres vivantes (monté par M1 à 08:59Z). Battement : « Bus M1.chef-lots 10 min ».
Base : origin/coord/train-ecrans-5 = ac82d59cc9 (train 29) à 08:47Z ; train 30 candidat 2a8b95bc09 non poussé ; a/train-31-assemblage-1111 fa8b2118d7 ; a/train-32-assemblage-1111 ef6aa6c86a.

## Fenêtres

| fenêtre | ancienne session | branche | tête (origin) | point d'arrêt | fautes reçues non traitées (bus, sans ack) | niveau | état |
|---|---|---|---|---|---|---|---|
| M1.lot-k | session_013TyqLGGzka91TcxpSo8NHb (archivée 08:50Z) → **session_013TyqLJ8jirHgzEyZkNu2kW** | a/lot-k-paie-reste-1111 | 419c56efa | tranches 1–3 jouées ; reste 4–6, build, merge train, P048-2, P052-5/6, RENDU ; puis lot G | P048-2 (…xikx), P052-5/6 (…3awq), acks …28jj …5jx4 à rejouer, …2u4z …l323 | SENSIBLE (Opus 5.5) | ROUVERTE 08:51Z |
| M1.lot-l1 | session_013TyqLFGXSWEaQZD9gKHwNQ (archivée 08:57Z) → **session_013TyqLJFupow5dmNfi2Zvk9** | a/lot-l-sicherheit-1111 | 48efa9bcbb | 111500 corrigée ; tranches 1–3 faites ; reste merge m1/lot-l2-1111 @31cfc3221e, bancs, 4–6, build, RENDU 17/17 ; puis F-L2-2 (419500, AUS) | …7s5l, …nr6o | SENSIBLE (Opus 5.5) | ROUVERTE 08:57Z (porte tout L) |
| M1.lot-l2 | session_013TyqLGL1L5VBvUEZg5c2Sv (archivée 08:51Z) | m1/lot-l2-1111 | 31cfc3221e | relecture 111800–111970 FINIE (1950 corrigée) | aucune ; F-L2-2 ouverte → l1 | SENSIBLE | NON rouverte (fondue dans l1) |
| M1.lot-j | session_013TyqLHQcAa5cSy7dCEEjzp (archivée 08:52Z) | a/lot-j-geld-sicht-1111 | 9002d2057 | J-D1/J-D2 faites (109000) ; tranches 1–3 : 5 rouges hors lot non rejoués ; reste banc entier 6 tranches sur la tête, rouges seuls vs candidate train 30, bancs .rouge parcours, build, RENDU | P021-F1 (…vw4y), P025-F5/P027-2 (…jpge), P068-F1 ; J-D3 rendue à A.q-dette | SENSIBLE (Opus 5.5) | ROUVERTE 08:59Z → **session_013TyqLFNoUCzHPRmDuFhXGW** ; après le train 30 |
| M1.lot-c | session_013TyqLJDG4nofsu8ztyJNXa (archivée 08:52Z) | a/lot-c-sid-1111 | 95bb9d46d9 | tranches 1–3 codes 1/1/1, 12 fichiers rouges non rejoués ; 4–6, eslint, build non joués ; FAUTE P025-F7/P032-4/P025-F4 à A (…hdup) | bancs .rouge P021-F2, P022-3, P023-F1, P025-F6, P028-1, p083-1 ; P060-F4 à écrire ; bancs u-app1 P094-02/P098-2/3/P099-04 | SENSIBLE | EN ATTENTE (4e) ; après le train 30, n'écrit plus App.jsx |
| M1.lot-h | session_013TyqLHTkRnKekJnAjfczfX (archivée 09:00Z) | a/lot-h-banc-rapide-1111 | 56260f1a24 (wagon sûr = c7a39fe284) | WAGON 1 RENDU (−35 %) ; au-dessus : WIP F-S5 écrit NON joué (ne pas fondre la tête) ; reste −50 % (fsModuleCache −9 à −17 % sur échantillon, mesure tranche 5 à refaire), ma-offline.mjs, F-S5 à prouver | F-S5 (…1g8u, non ackée) | MOINS SENSIBLE (Opus 5) | EN ATTENTE (5e) |
| M1.lot-g | (aucune) | a/lot-g-offline-nummern-1111 | eb8976231b | exclu train 31 : conflit lohn/klaerung.js | — | SENSIBLE | porté par M1.lot-k après son wagon |
| M1.lot-m | (aucune) | a/lot-m-ma-schnell-1111 | e970f0207c | au train 31 | — | SENSIBLE | porté par moi si rouge/conflit |

## Décisions en cours
- Lot G → porteur M1.lot-k (décision M1) : merge train, résoudre klaerung.js, bancs, RENDU ; 107000/107100 inchangées ; P002-5.
- Lot L → une seule fenêtre (l1) ; revert ca9c91d7b4 par l'assembleur au train 32 ; jamais en fusion directe.
- Lot C → train 32 en dernier ; SchichtDetail : garder les deux imports ; styles.js `.wm-zeit` : ligne du train.
- Lot H → fusionner le train, garder 7aedd11d5c et cfe42ddb4d dans hotfix-0611-rpc-woche-pglite.test.js.

## Wagons rendus (depuis la relève)
- 08:56Z lot-h a/lot-h-banc-rapide-1111 @c7a39fe284 → A.file (bus …M1_chef-lots-A_file-ub9s) : 18/0, merge-tree propre, banc 6×0, build 0, migration 301000.

## Messages du chef
- 08:56Z URGENT F-L2-2 à A (bus …M1_chef-lots-A-vhdi) : correction 419500 derrière AUS par lot-l1.

## Battement 09:10Z
- Train 30 sur origin/coord/train-ecrans-5 = 7e8b6d789 (contient ca9c91d7b4). Dit à lot-k (merger, 492 derrière, propre), lot-j (merger, conflit registre seul), lot-l1 (NE PAS merger : revert ca9c91d7b4 par l'assembleur du train 32).
- Têtes : lot-k dca536d5d0 · lot-l1 82d15a1a91 · lot-j 9002d2057.
- Boîte M1.lot-c (sans session) : 20261111T090138Z-M1_r17b-M1_lot-c-ja84 (V-11, V-16 déjà faites sur la branche) → à donner à la relève de lot-c.

## 09:34Z — décisions de A relayées par M1
- Express 30b en prod : train = fddbebab1e. K et J fusionnent ; L non.
- F-L2-2 : la fuite est EN PROD (A a vérifié le corps). PRIORITÉ 1 de lot-l1 : branche à part m1/lot-l-f-l2-2-1111 depuis fddbebab1e, 419500 seule derrière AUS lot_l.antraege_eigen_strikt, WAGON urgent détaché à A.
- Lot L : 111000–111400 réduisent un accès sans interrupteur → derrière AUS avant le train 32 (lot-l1, après F-L2-2).
- Lot J : banc d'écriture « AUS » pour 109100 exigé avant de fondre. Train 31 visé 10:30Z.
