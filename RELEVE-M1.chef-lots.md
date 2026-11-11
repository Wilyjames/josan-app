# RELEVE-M1.chef-lots (11.11, relève de 08:45Z)

Ancien chef : session_013TyqLGFrnBjU6cnPugBsRv (échoué, archivé par M1). Nouveau chef : M1.chef-lots (relève), coordinateur M1.
Quota : 2 fenêtres vivantes. Battement : « Bus M1.chef-lots 10 min ».
Base : origin/coord/train-ecrans-5 = ac82d59cc9 (train 29) à 08:47Z ; train 30 candidat 2a8b95bc09 non poussé ; a/train-31-assemblage-1111 fa8b2118d7 ; a/train-32-assemblage-1111 ef6aa6c86a.

## Fenêtres

| fenêtre | ancienne session | branche | tête (origin) | point d'arrêt | fautes reçues non traitées (bus, sans ack) | niveau | état |
|---|---|---|---|---|---|---|---|
| M1.lot-k | session_013TyqLGGzka91TcxpSo8NHb | a/lot-k-paie-reste-1111 | 419c56efa (WIP 08:47Z) | tranches 1–3 du banc entier jouées, 4–6 + build non joués ; agenten-bauD ré-épinglé | P048-2 (…xikx), P052-5/6 (…3awq), hors hash vert 058-3/058-5/P059-2/5/6 (…2u4z), P053-5/P053-1 (…l323) | SENSIBLE | sauvegarde en cours → rouverte en 1er ; porte ENSUITE le lot G |
| M1.lot-l1 | session_013TyqLFGXSWEaQZD9gKHwNQ | a/lot-l-sicherheit-1111 | 639dcda014 | relecture 8/17 bonne ; attend banc entier + build + moitié l2 | VERDICT lot-l (…7s5l) | SENSIBLE | sauvegarde en cours → rouverte en 2e (porte tout L, fusionne m1/lot-l2-1111) |
| M1.lot-l2 | session_013TyqLGL1L5VBvUEZg5c2Sv | m1/lot-l2-1111 | (pas sur origin à 08:47Z) | relecture 111800–111970 | VERDICT lot-l (…lkiq) | SENSIBLE | sauvegarde en cours → NON rouverte (fondue dans l1) |
| M1.lot-j | session_013TyqLHQcAa5cSy7dCEEjzp | a/lot-j-geld-sicht-1111 | 7dec30073c | train fusionné, banc entier en cours | P021-F1 (…vw4y), P025-F5/P027-2 (…jpge), J-D1/D2/D3 (…csad) | SENSIBLE | sauvegarde en cours → 3e ; se fond APRÈS le train 30 |
| M1.lot-c | session_013TyqLJDG4nofsu8ztyJNXa | a/lot-c-sid-1111 | ec52168554 | fusion train 29 faite, SchichtDetail import déplacé ; bancs complets non rejoués | P021-F2/P022-3/P023-F1 (…i7b6), P025-F6/P028-1 (…cpjw), VERDICT (…k7d5), P083-F1 (…cyli), P060-F4 (…j5qq) | SENSIBLE | sauvegarde en cours → 4e ; n'écrit plus App.jsx/styles/roles/src/lib (FAUTE → A.u-app1) ; après le train 30 |
| M1.lot-h | session_013TyqLHTkRnKekJnAjfczfX | a/lot-h-banc-rapide-1111 | 249aed4270 | course « après » 6 tranches | F-S5 s1-waechter (…1g8u), VERDICT banc hotfix-0611 (…ly3f) | MOINS SENSIBLE | sauvegarde en cours → 5e |
| M1.lot-g | (aucune) | a/lot-g-offline-nummern-1111 | eb8976231b | exclu train 31 : conflit lohn/klaerung.js | — | SENSIBLE | porté par M1.lot-k après son wagon |
| M1.lot-m | (aucune) | a/lot-m-ma-schnell-1111 | e970f0207c | au train 31 | — | SENSIBLE | porté par moi si rouge/conflit |

## Décisions en cours
- Lot G → porteur M1.lot-k (décision M1) : merge train, résoudre klaerung.js, bancs, RENDU ; 107000/107100 inchangées ; P002-5.
- Lot L → une seule fenêtre (l1) ; revert ca9c91d7b4 par l'assembleur au train 32 ; jamais en fusion directe.
- Lot C → train 32 en dernier ; SchichtDetail : garder les deux imports ; styles.js `.wm-zeit` : ligne du train.
- Lot H → fusionner le train, garder 7aedd11d5c et cfe42ddb4d dans hotfix-0611-rpc-woche-pglite.test.js.

## Wagons rendus (depuis la relève)
(aucun)
