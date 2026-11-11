# RELÈVE M1.chef-revues (11.11, mise à jour 09:03Z)
Chef : session_013TyqLFejRgWMz4EwfT78qn (remplace session_013TyqLFHkNBrD3TD9a1Nq4T). Quota : 2 fenêtres vivantes. Battement : « Bus M1.chef-revues 10 min ».
Base : origin/coord/train-ecrans-5 @ac82d59cc9 (train 29).

| fenêtre | ancienne session | branche | tête | point d'arrêt | fautes non traitées | niveau | état |
|---|---|---|---|---|---|---|---|
| M1.r31 | session_013TyqLJZB8s5LHw5sDBoXeL (archivée) | a/rev-koordination-1111 | d3e00dd524 | wagon r31-1 rendu à A 08:59Z (relais) ; lot 2 : revue écrans, X1–X3 à router | PR-gf-c-05, F22b (1) | SENSIBLE | ROUVERTE session_013TyqLGvFrHy85tBbtppWw7 |
| M1.r26 | session_013TyqLGSXV3rMobESwxgRyW (arrêtée ; archivage refusé ici) | a/rev-ln-1111 | bcc4173b58 | WIP P032 ; banc large à rejouer ; table reiterFuer en double ; wagon | P032-4 ×2, P032-3, F22b (5), S-INDEX-23 | SENSIBLE | ROUVERTE session_013TyqLEgr9Q857JM1M2285H |
| M1.r29a (+b, c) | session_013TyqLFLvMgWx58aRrmVXqD (arrêtée ; archivage refusé) | a/corr-verwaltung-1111 | 939e692ca8 | wagon 1 rendu @d629466273 ; R29A-1/2/4/5 hors wagon ; fusion r29b @ae0d57ee59 + r29c @761efeacd3, bancs, wagon 2 | PR-verw-c-07, F22b (3), P096-03 (à trancher), R29A-4 porte (r29b) | SENSIBLE | en attente (3e) |
| M1.r27 | session_013TyqLGzrg549xxVKc2w3v7 (arrêtée ; archivage refusé) | a/rev-papierkorb-1111 | 9560b34a1c | 2 rouges = registre liens ⑦ (liens.test.js:335) ; conflit manifest-abweichungen.json au merge du train ; PK-12 ; migration 302000 | F22b (2) | SENSIBLE | en attente (4e) |
| M1.r30a | session_013TyqLJh3uiUTdHS4Guo1Qi | a/rev-datencenter-1111 | 76348b1862 | train fusionné propre ; périmètre 600 tests 0 ; banc ENTIER à rejouer par tranches puis wagon ; FAUTE H7 → A.u-styles non envoyée ; serveur/lenteur/collisions | P026-3, F22b (1), PR-gf-c-13, P040-06 (≈P030-4 ?) ; INFO hors hash vert couvertes | SENSIBLE | en attente (5e) |
| M1.r28 | session_013TyqLFBAjcCxLRqdD3etLC | a/rev-unterkunft-1111 | 7340032ea0 | WAGON r28-1 @37d6294bc6 rendu à A 09:02Z (liens ⑧ = artefact) ; prochain P039-3, P039-4 (bancs rouges prêts) | P039-1/3/4, PR-verw-c-05/06, F22b (8) | SENSIBLE | en attente (6e) |
| M1.r30b | session_013TyqLFRvVdDWYg95bmGFu6 | a/rev-dateien-1111 | c0e04acd4e | wagon 1 rendu @188a4bbf69 ; REV 13 (P023-F4) + REV 14 vertes, train NON fusionné ; merge, wagon 2 ; FAUTE storage.js:487 → A ; revue profonde | PR-verw-c-03/04, P016-F3/F5 à relire | SENSIBLE | en attente (7e) |
| M1.r25 | session_013TyqLEv4dUAfjTYDZJGUYM | a/corr-g3-divers-1111 | 28c8e4967b | P034-02 corrigée ; conflit manifest-abweichungen.json (307000) ; reste migration 307100 (P004-02), décision n°15 kraftstoff (attend M1.c-kraft), P034-01 ; App.jsx:11030 → A | P004-01/P064 couvertes par 28c8e4967b | SENSIBLE | en attente (8e) |
| M1.r24 | session_013TyqLHc4FQVnHauUhekDzR | m1/r24-1111 | ce1c118aff | inventaire rendu à A ; sauvegarde à demander | — | MOINS SENSIBLE | en attente (9e) |
| M1.r23 | session_013TyqLEbqGAkdRJgvhYizF6 | a/mod-tutorial-1111 | e84f9eb969 | 13 chapitres ; sauvegarde à demander | — | MOINS SENSIBLE | en attente (10e) |
| M1.r29b | session_013TyqLHBrTWxdtGDR2Wvoe1 | m1/r29b-1111 | ae0d57ee59 | fusionné par r29a ; sauvegarde à demander | R29A-4 porte | SENSIBLE | NON rouverte |
| M1.r29c | session_013TyqLJMe7NzFVmqhX7ojj9 | m1/r29c-1111 | 761efeacd3 | fusionné par r29a ; sauvegarde à demander | — | SENSIBLE | NON rouverte |
| M1.r32 | — (rendu par M1) | a/parcours-090-1111 | e0a944f530 | P090-01 fait ; profil Material/Lager à jouer | — | MOINS SENSIBLE | en attente (11e) |

Sous-plages migrations neuves : r23 419000–039 · r25 040–079 · r26 080–119 · r27 120–159 · r28 160–199 · r29a 200–319 · r30a 320–359 · r30b 360–399 · r31 400–439 ; 440–499 libre.
Gel : src/modules/verwaltung/radarSchale.js (lot C) jusqu'au VERDICT du lot C.
Wagons rendus à A : corr-verwaltung @d629466273 · rev-dateien @188a4bbf69 · rev-koordination @d3e00dd524 · rev-unterkunft @37d6294bc6 (09:02Z) (08:59Z, relais du rendu r31 de 03:55Z resté chez l'ancien chef).
Blocage : archive_session refusé par le classifieur pour les sessions créées par l'ancien chef (r31 seule archivée) → demandé à M1.
