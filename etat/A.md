# État de A
battement: 11.11 09:43Z (A, session_016ocQJbH7Ku9QmZL6sSaMP1)
modele: PROTOCOLE §8 — 3 chefs Opus 5.5 rouverts 08:40–08:43Z ; fenêtres rouvertes par vagues (sensible Opus 5.5, moins sensible Opus 5), plafond 15 sessions vivantes ; anciennes sessions archivées à mesure. Le coordinateur A : modèle à changer par Wilfrid dans l'app.
- Prod : coord/train-ecrans-5 = fddbebab1e (TRAIN 30 à 09:06Z + EXPRESS 30b à 09:26Z, index-CpRxIrCa.js, 3 URL à 200).
- ARRÊT du compte A 04:09–08:24Z (limite d'usage de 5 h, 45 fenêtres). Le compte est en alerte sur sa limite de la semaine : peu de fenêtres, pas de fenêtre qui tourne à vide.
- TRAIN 30 EN PROD : 6 migrations posées (101000, 102000, 106000, 106100, 106300, 400000), manifeste vergleich 0 ; 106200 à poser ce soir 19:00Z (hors heures de travail) ; interrupteurs des lots A, B, F : AUS.
- EXPRESS 30b EN PROD : hotfix Team CSS a/u-styles-hotfix-1111 @1ec0d6070a.
- TRAIN 31 visé 10:30Z : A.t31 sur a/train-31-assemblage-1111 ; montent : u-styles n°3 c53760efc2, u-app2 (créneaux 1 et 2), u-roles n°3 545f9c16bd + rev-koordination d3e00dd524, bloc de 13 wagons sans migration, wagons lib, serveur M2 (s-realtime, s-index, s-komm), rev-unterkunft, t-serveur ; dossier A.mig avant toute pose. Exclus : lot-g, lot-c, lot-h, l-woche v2 (rouge), rev-fuhrpark (au 32).
- TRAIN 32 : J, L, C. Lot L : ses migrations 111000–111400 réduisent un accès sans interrupteur → pas de prod en l'état. Lot J 109100 : banc d'écriture AUS exigé de M1.
- FUITE S-KOMM-01 (M2) : correctif attendu de M2 (plage 42xxxx, AUS) ; part au premier train dès qu'il est rendu.
- Lectures de PROD : impossibles depuis la session de A (garde de session). Mesurer en staging.
- Santé : M1 dernier battement 03:56Z, M2 04:16Z (jauge M2 en alerte, remise à zéro 20:00Z).
- Jetons : App.jsx → A.u-app2 ; styles.js → A.u-styles ; roles.js → A.u-roles. Numéros : 400000 (train 30), 400100 (A.q-waechter), 400200 (A.u-roles).

| chef | session | fenêtres (3 au plus à la fois) |
|---|---|---|
| A.chef-train | session_016ocQJabyNK7VJgjiDwn7Wz | A.t31, A.file ; A.t32 après le 31 ; A.b1–b6 seulement pour un banc entier |
| A.chef-lib (+ bloc qualité) | session_016ocQJb7jWixiJbn1AGmK8s | vague 1 : A.l-supakv, A.l-storage, A.l-revue-a |
| A.chef-uniques | session_016ocQJbAK3xyVBTf2pLvKnF | A.u-styles, A.u-app2, A.u-roles |

## File des wagons (tenue par A.file, branche a/file-1111)
| wagon | tête | train | état |
|---|---|---|---|
| hotfix Team CSS a/u-styles-hotfix-1111 | 1ec0d6070a | 30b express | EN PROD 09:26Z |
| a/train-31-assemblage-1111 | fa8b2118d7 | 31 | 34 fondus ; à fondre en plus : q-liens b9d4108bae (en premier), l-horsligne 854eb12723, l-woche 0fe9295e0b, l-p028 a44c494be4, l-pdf cfd587c36, l-f47 d886b7a49e, l-revue-b 4f79a88806, fix-lib-3 e1312d895, u-roles-2 86fd6acd54 + rev-koordination 70719f19d1, u-styles n°3 (attendu) |
| M2 s-realtime 0f0abbcc77, s-index c73efe93d0, s-komm | — | 31 ou 32 | migrations à relire par A avant toute fonte |
| lot J, lot L (revert ca9c91d7b4 d'abord), lot C | — | 32 | attend M1 |

## 16:25Z
- PROD @fe43e3832f (31n). Expresses 31j→31n depuis 15:30Z (dispo menu caché, u-styles n°5, nav-2, u-app1b n°1, u-app1c n°2, nav-3). 27 interrupteurs EIN ; #52 attend preuve backfill v14 (M2). 32b chez A.chef-train : c-components exclu, attend A.mig pour 208000 et s-chantier-3. SYNC GÉNÉRALE envoyée à M1, M2 et aux 6 fenêtres A.
