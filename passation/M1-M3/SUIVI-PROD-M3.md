# SUIVI PROD M3 · 08:05Z · copie du tableau M3 de 08:00Z, écrit par M1.liaison-m3 (un lot n'est fermé qu'EN PROD, ou ALLUMÉ s'il porte un interrupteur)
| fenêtre | lot | tête | état | prochaine étape | heure | blocage |
|---|---|---|---|---|---|---|
| M1 | M3-L04 LN papier (express n° 1) | @5899d6dff3 | ALLUMÉ | EN PROD 07:40:49Z ; ln:vorbereitet_nur_auf_wunsch = an EN PROD 07:54:50Z (…oj99) | fait | — |
| M3.lnp3 | M3-L13 LN papier phase 3 (plusieurs dépôts + Leistungszeitraum + clôture) | m3/ln-papier-mehrfach-37-1113 @5cc7c12202 | EN COURS | suite entière (7108 blancs, colonne 5899), puis RENDU ; express n° 2 demandé à M1 | 09:00Z | OUI/NON M1 express n° 2 |
| M3.metier37 (rouverte) | T45 assets 142 > 140 | m3/t45-37-1113 @c87c1ca2e8 | EN COURS | correctif sans fichier neuf + mesure | 08:35Z | — |
| M3.css37b | T31 | m3/t31-37-1113 @18409895a9 | EN COURS | passe 2228 → RENDU | 08:15Z | — |
| M3.css37b | T28 | @c8d52e866e | RENDU | monter au 37 (chef-37) | 08:45Z | nav 315 |
| M3.app37 | T36 W1 + T6-03 + W2 | W1 @9229fcb370 (RENDU) ; T6-03 0f3af77350 | EN COURS | rejeu de 895 → push T6-03 ; W2 MonatView prêt | 08:30Z | nav 223 |
| M3.josan37 | M3-L06 G1–G8 | @d7e6df3295 | RENDU | monter au 37 (chef-37) | 08:45Z | nav 304 |
| M3.josan37 | M3-L07 G3 | @d631e38201 | EN COURS | passe 2776 → RENDU | 09:40Z → 38 | gel 08:45Z |
| M3.team37 (rouverte) | M3-L11 W3 + M3-L12 koepfe-p1 | @70f74bacff / @fd013a7799 | RENDU | monter au 37 ; 432390/432400 acceptées (M1 …q9ym) | 08:45Z | nav 142 + 481 |
| M3.team37 | L2 4 bis T02-t04..t12 (ba-13) | @7fc4385792 | REÇU | 9 tranches | 09:30Z | — |
| M3.rejeu37 (rouverte) | L2 4 bis t06-t03..t08 + T02-t00..t03 (ba-13) | @26d9e14cb8 / @7fc4385792 | REÇU | 10 tranches | 09:30Z | — |
| M3.qmpost37 (rouverte) | L3 4 bis s-lohn04 (½) puis L1 part M3-b | @60fd119355 | REÇU | listes demandées à s-lohn04 ; L1 à 09:05Z | 10:00Z | listes s-lohn04 |
| M3.tuto37 (rouverte) | L5 mesure T50 puis L1 part M3-a | depuis a/train37-1113 | REÇU | docs/t50/MESURE.md ; L1 à 09:05Z | 10:30Z | — |
| M3.allumage37 (neuve) | L4 plan d'allumage 37 | m3/allumage-37-1113 | REÇU | LOTS-37.json + CLASSE-C.md | 09:45Z | — |
| — | AU TRAIN 37 (montés) | — | AU TRAIN | T19, W1-37, W9, W11, T33, T34, T35, T39, T45*, T46, L08, L09, L10, 431320 (*T45 sous condition assets) | gel 08:45Z | — |

L04b express LN papier : ALLUMÉ en prod 07:54:50Z (FERMÉ, contrôle erreurs 08:10Z). T36 W2 : part au 38 (M1 …qydc).
