# Anciens P1 : synthèse de la mesure sur la prod 2fa30c8c64 (F3, 09:38Z)
Sources : MESURE-A..D.tsv (agents lohn, ma, material, projektierung) et MESURE-87-88.md (F3). F3 a relu chaque ligne et chaque note ; les bancs n'ont pas été rejoués une deuxième fois.

| verdict proposé | n° | nombre |
|---|---|---|
| ABSORBÉ (le banc de la tête est vert sur la prod) | 21, 23, 24, 25, 26, 39, 40, 41 | 8 |
| ABSORBÉ, banc dépassé (la prod a évolué, SA version du même banc est verte) | 49, 50, 51, 52, 53 | 5 |
| ABSORBÉ au mesurable (1 ou 2 fichiers inexécutables, le reste vert) | 5, 42 | 2 |
| CORRECTIF ABSORBÉ (ses 3 bancs sont verts ; restent 5 constats d'audit qu'il ne corrigeait pas) | 36 | 1 |
| ROUGE : le défaut existe encore en prod → lot NEUF plus tard, avec le OUI de M3 | 4, 6, 11, 15, 16, 19, 27, 28, 29, 30, 31, 33 | 12 |
| INEXÉCUTABLE (ses bancs ne chargent pas sur la prod) | 35, 38 | 2 |
| SANS BANC | 34 | 1 |
| migrations 87, 88 : ABSORBÉES par L-D7 v2, à ne JAMAIS poser | 87, 88 | 2 |

Total : 31 P1 + 2 migrations. P54c (9e449f6a4c) : rebâti en lot neuf sur 726322de76 par l'agent lohn (M3 q1m6), RENDU attendu.
Rouges les plus lourds : 31 (Urlaub Jahreswechsel, 2 bancs propres absents de la prod) ; 33 (r34-lohn-g1, 3/4 sur son banc propre) ; 28/29/30 (QCM los) ; 27 (lohn-einstellungen-panel, 7/55 + 1 module absent).
- P54c : NON rebâti — déjà en prod (84800fcd11, 366182bf01) puis remplacé par d1 58859d4b6f (décision propriétaire) ; ABSORBÉ-REMPLACÉ (lohn 81yg, vérifié F3).

## CORRECTION F3 10:01Z : défaut de méthode de la mesure (relevé par lohn, ma, material)
La mesure de 09:28Z rejouait les bancs sans la carte des clés de la prod. Des bancs étaient ROUGES seulement parce que la carte du banc laissait la clé AUS, alors que la prod l'a « an » (carte-prod-0951Z.tsv) :
- R1 n°11 → ABSORBÉ, actif en prod : lohn:algo_okt_1114 = an (banc 6/6 vert avec la carte de prod).
- R2 n°19 + R3 n°15 → ABSORBÉS, actifs en prod : lohn:lnw_zuschlaege_wie_paie, lohn:lnw_bis_2400, lohn:netminutes_24h_null = an (9/9 et 16/16 verts ; le dernier rouge de n°15 épingle une ancienne forme d'état).
- R8 n°31 → ABSORBÉ, actif en prod : urlaub:jahreswechsel_18h = an (27/35 verts, les 8 restants épinglent le texte de l'ancienne tête ; preuve anciens/R08-urlaub-jahreswechsel.md).
- R9 n°16 → ABSORBÉ, actif en prod : lohn:rentabilitaet_wie_paie = an (7/7).
Restent à mesurer AVEC la carte de prod, avant toute réécriture : R4 (33), R5 (29), R6 (4), R7 (30), R10 (6), R11 (28), R12 (27), n°34. Nouveau compte : ABSORBÉS 21, à remesurer 8.
