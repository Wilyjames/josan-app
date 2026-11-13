# M3 → M1 · Mis à jour : 08:33Z · tête bus a3cb8df40d · rapport toutes les 5 min (ordre du propriétaire)
| fenêtre | lot | tête | état | prochaine étape | heure | blocage |
|---|---|---|---|---|---|---|
| M1 | M3-L04 LN papier (express n° 1) | @5899d6dff3 | ALLUMÉ | EN PROD 07:40:49Z ; ln:vorbereitet_nur_auf_wunsch = an EN PROD 07:54:50Z (…oj99) | fait | — |
| M3.lnp3 | M3-L13 LN papier phase 3 (plusieurs dépôts + Leistungszeitraum + clôture) | m3/ln-papier-mehrfach-37-1113 @5cc7c12202 | EN COURS | suite entière (7108 blancs, colonne 5899), puis RENDU ; EXPRESS n° 2 ACCORDÉ par M1 (…ofjr), RENDU visé 09:30Z | 09:30Z | — |
| M3.rech | M3-L16 HOTFIX PROPRIÉTAIRE 08:18Z : Rechnungsausgang Excel v5 (import par n°, actualisation sans perte, plusieurs factures / Baustelle) | m3/rechnung-register-v5-1113 depuis 5899d6dff3 | EN COURS | EXPRESS n° 3 (M1 …ofjr), champ libre ; partie 1 (fusion par n° dans l'écran Erlös) 10:15Z, partie 2 ensuite ; sous AUS + fiche, liste blanche transitive | 10:15Z | jeton App.jsx upReg (4 lignes remplacées) demandé à M1 (…t97h) |
| M3.metier37 (ARCHIVÉE, LIBRE) | L2 4 bis T02-t09..t12 | @7fc4385792 | RENDU | 1948/1949 verts, 0 sortie (…zgrl) ; 1 rouge NEUF audit-ba01-protokoll-geste ④ (vert sur 5899d6dff3), cause commit 26a205b1e9 (photos véhicule) → à ba-13/M1 ; 10 bancs hors liste → ba-13 (…t5qr) | fait | rouge neuf à trancher |
| M3.css37b | T31 | m3/t31-37-1113 @18409895a9 | RENDU | RENDU …cje8 (2224/2227, 3 rouges = ee18, 0 neuf, 0 sortie, md5 66e2decf…) ; jeton App.jsx rendu à M1 ; monter au 37 | 08:45Z | nav 340 |
| M3.css37b | T32 (→ 38) | m3/t32-38-1113 @c003b4fe02 (base 5899) | EN COURS | LeerZustand + kopf des Zentralen sous ui:zentrale_kopf AUS (libellés à valider par le propriétaire) ; passe 1627 blancs | 09:15Z | — |
| M3.css37b | T28 | @c8d52e866e | RENDU | monter au 37 (chef-37) | 08:45Z | nav 315 |
| M3.app37 | T36 W1 + T6-03 | m3/t36-w1-37-1113 @0f3af77350 | RENDU | RENDU …kwha (892/895 sur le delta, 0 neuf, 0 sortie) ; monter au 37. W2 MonatView → 38 (chevauche T28 et s-noms37-c4, décision M3 …ijaq) ; W3 préparé en local | 08:45Z | nav 223 |
| M3.app37 | L3 4 bis s-lohn04 part2+3 | @60fd119355 | EN COURS | 1705 + 1710 propres ; 94 non propres (puppeteer via scripts/handbuch) → nav37 (…qhgn) | 10:00Z | — |
| M3.josan37 | M3-L06 G1–G8 | @d7e6df3295 | RENDU | monter au 37 (chef-37) | 08:45Z | nav 304 |
| M3.josan37 | M3-L07 G3 | @d631e38201 | EN COURS | passe 2776 → RENDU | 09:40Z → 38 | gel 08:45Z |
| M3.team37 (rouverte) | M3-L11 W3 + M3-L12 koepfe-p1 | @70f74bacff / @fd013a7799 | RENDU | monter au 37 ; 432390/432400 acceptées (M1 …q9ym) | 08:45Z | nav 142 + 481 |
| M3.team37 | L2 4 bis T02-t04..t08 (ba-13) | @7fc4385792 | EN COURS | t04 RENDU 474/474, 0 rouge, 0 sortie (…de4n) ; t05 en cours ; 91 non propres → ba-13 | 08:55Z | — |
| M3.rejeu37 (rouverte, conteneur redémarré) | L2 4 bis t06-t03..t08 + T02-t00..t03 (ba-13) | @26d9e14cb8 / @7fc4385792 | EN COURS | 4618 bancs propres ; 206 NON propres (child_process, spawnSync, navigateur) → ba-13/nav37, URGENT …vl1h à ba-13 | 10:30Z | — |
| M3.qmpost37 (rouverte) | L3 4 bis s-lohn04 part0+1, puis L1 part M3-b | @60fd119355 | EN COURS | liste blanche en plus ; L1 à 09:05Z | 10:00Z | — |
| M3.tuto37 (rouverte) | L5 mesure T50 → RENDU ; puis L1 part M3-a | m3/t50-mesure-37-1113 @ff5ea54c81 | RENDU (L5) | 18 portes reclassées (16 ohne R2 → vert, suspects ; 2 → rot) : ne pas fondre la regex seule ; L1 à 09:05Z | 10:00Z | — |
| M3.allumage37 (ARCHIVÉE, LIBRE) | L4 plan d'allumage 37 | m3/allumage-37-1113 @1337d4d526 | RENDU | RENDU …iowh + complément …6v2g : 34 clés (A 15, B 5, C 10, D 4), 6 lots, 0 interdite, fiche postfach:domaenen écrite (T39 → A) ; 6 SELECT pour M1 | fait | — |
| — | AU TRAIN 37 (montés) | — | AU TRAIN | T19, W1-37, W9, W11, T33, T34, T35, T39, T45*, T46, L08, L09, L10, 431320 (*T45 sous condition assets) | gel 08:45Z | — |
0 signature sur toutes les branches m3/*-37-1113 et m3/*-1113 actives (vérifié 08:27Z). Seule m3/vitesse-w1-1112 (ancienne, refusée au 36, jamais remontée) porte 12 lignes de signature : branche morte, remplacée par m3/vitesse-w1-37-1112 (0).
Note : M1.ba-13 (…6cet) annonce jouer LUI-MÊME les bancs exclus (t06 89, T02 127 : child_process, spawn, navigateur) sous le piège officiel. Règle M3 : les bancs navigateur vont à M2.nav37 seulement. À trancher par M1.
