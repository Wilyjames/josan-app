# Appels et Ko d'une page ouverte (Z1, 25.12.2026)

Banc, réglages de la production, données d'essai, Ko compressés. Avant : zug43-stand-0045. Après : le même état plus ce lot, les deux clés allumées. L'état livré (7d323faa332, repris sur zug44-stand-0225) a été ouvert quatre minutes au banc : aucun refus, aucune erreur ; il n'a pas été remesuré en entier.

## Temps réel, 16 minutes, trois postes ouverts ensemble, sonnette entre eux (la mesure la plus proche de la réalité)

| Poste | Ouverture, 1re minute (appels / Ko) | 16 min avant | 16 min après |
|---|---|---|---|
| Chefin, bureau | 527 / 674 → 475 / 647 | 659 / 953 | 302 / 210 |
| Einsatzleiter, bureau | 393 / 905 → 336 / 736 | 607 / 1164 | 247 / 351 |
| Mitarbeiter, téléphone | 71 / 59 → 57 / 58 | 119 / 124 | 59 / 31 |

## Tous les postes, par heure (20 minutes en horloge accélérée, × 3)

L'horloge accélérée n'atteint pas le Worker : au bureau, le gain réel en Ko est plus grand que dans ce tableau (jusqu'à 520 Ko du catalogue comptés en trop sur 20 minutes). L'ouverture ne se compare pas ici (elle dépend de la charge du banc) ; elle est dans le tableau du haut.

| Poste | Ouverture avant (appels / Ko) | Par heure avant | Par heure après | Appels | Ko |
|---|---|---|---|---|---|
| chefin, bureau | 260 / 504 | 3015 / 3888 | 1365 / 969 | − 55 % | − 75 % |
| einsatzleiter, bureau | 165 / 433 | 2559 / 4986 | 1293 / 2223 | − 49 % | − 55 % |
| teamleiter, bureau | 202 / 793 | 2070 / 4032 | 1092 / 1995 | − 47 % | − 51 % |
| lohn, bureau | 168 / 364 | 2523 / 3828 | 1305 / 2118 | − 48 % | − 45 % |
| verwaltung, bureau | 164 / 389 | 2427 / 4032 | 1389 / 2523 | − 43 % | − 37 % |
| fuhrpark, bureau | 157 / 482 | 2022 / 4167 | 1203 / 2481 | − 41 % | − 40 % |
| kraftstoff, bureau | 139 / 357 | 2292 / 3837 | 1224 / 2445 | − 47 % | − 36 % |
| lnb, bureau | 141 / 362 | 2124 / 3921 | 1188 / 2145 | − 44 % | − 45 % |
| mitarbeiter, téléphone | 42 / 47 | 405 / 492 | 201 / 93 | − 50 % | − 81 % |
| chefin, téléphone | 258 / 483 | 3039 / 3888 | 1650 / 1254 | − 46 % | − 68 % |
| einsatzleiter, téléphone | 164 / 416 | 2457 / 4596 | 1419 / 2610 | − 42 % | − 43 % |
| material, bureau | 178 / 455 | 2091 / 3180 | 1191 / 2106 | − 43 % | − 34 % |
| unterkunft, bureau | 160 / 361 | 2214 / 3606 | 1179 / 2064 | − 47 % | − 43 % |
| qm, bureau | 217 / 737 | 2391 / 4848 | 1197 / 1920 | − 50 % | − 60 % |
| projektmanager, bureau | 170 / 377 | 2202 / 3819 | 1095 / 1992 | − 50 % | − 48 % |
| statistiker, bureau | 225 / 863 | 1932 / 3240 | 1170 / 2541 | − 39 % | − 22 % |
| master, bureau | 225 / 456 | 2940 / 3567 | 1737 / 1326 | − 41 % | − 63 % |

## Ce qui était répété

1. Des clés `app_state` relues toutes les deux à cinq minutes alors que le canal temps réel dit déjà qu'elles n'ont pas changé : `lesen:still_1225`.
2. Les grands paquets (faits, « Mein Zwilling », catalogue de 130 Ko, réglages, droits, plan) renvoyés entiers sans changement : `lesen:nur_neues_1225`, le serveur répond « pareil ».
3. 106 mesures du Zwilling republiées chaque minute à cause d'une règle qui va et vient : corrigé, sans clé.
4. Le tampon de la répartition demandé toutes les 30 s : toutes les 5 min tant que le canal vit, sans clé.

## Fraîcheur

Sept clés changées ailleurs, une par une, sonnette comprise (Chefin, bureau) : l'écran relit la même nouvelle version avec et sans les clés, dans les 9 secondes observées. Canal fermé, retour après 15 s caché, réseau revenu, écriture d'ici : tout se relit comme avant.

## Laissé

La carte des réglages (21 Ko) est encore lue quatre fois à l'ouverture au bureau. Gain possible 40 Ko par ouverture, dans des contrôles faits avant d'écrire : pas touché.
