# RELÈVE M2.chef-preuves — 11.11 ~09:00Z (écrite par le chef neuf depuis git ; l'ancien chef session_01CJuqpnJ5h6dAcC1HjS86UA est mort à 04:22Z sur la limite d'usage)

Arbre jugé : candidate du train 30 `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Niveau de toutes les fenêtres : MOINS SENSIBLE (vérificateur de preuves → `claude-opus-5`), sauf une faute BLOQUANTE (P096-04) qui se juge mais ne se corrige pas ici.

## Fenêtres
| adresse | parcours | session (ancienne) | branche | tête poussée | POINT D'ARRÊT | état session |
|---|---|---|---|---|---|---|
| M2.v01 | 001–005 | tenue par M2 | m2/v01-1111 | 0a7254fa5c | passage train 30 fait | (M2) |
| M2.v02 | 006–010 | session_01CJuqppbw3mjHmeikn4YAku | m2/v02-1111 | 0021ee1722 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v03 | 011–015 | session_01CJuqpmJVUbZMajLJX6FUYL | m2/v03-1111 | e247fa31d0 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v04 | 016–020 | session_01CJuqpmo4wKhHdEXKUqc2Ni | m2/v04-1111 | e80290cd01 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v05 | 021–025 | session_01CJuqpmxKJxYykHPPM7cGvW | m2/v05-1111 | d72d4bb6ee | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v06 | 026–030 | session_01CJuqpkJk5NEARVTDvqmxF4 | m2/v06-1111 | c652b604d4 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v07 | 031–035 | session_01CJuqpnhLBUjBn12LQrf9aW | m2/v07-1111 | 3169a83e12 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v08 | 036–040 | session_01CJuqpkzQnR4miigrdrYKf3 | m2/v08-1111 | 119e395b83 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v09 | 041–045 | session_01CJuqpn7xVjBySs8G9Ccez4 | m2/v09-1111 | 0fc59e67e4 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v10 | 046–050 | session_01CJuqppbQ4FW35e3jpA6Jvw | m2/v10-1111 | 09a531d1e8 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v11 | 051–055 | session_01CJuqppb2UaV5pVBoti6Lv4 | m2/v11-1111 | 1f1b6ae770 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v12 | 056–060 | session_01CJuqpp4zTHM9FcK1TAjKkp | m2/v12-1111 | d3e0ba3bcf | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v13 | 061–065 | session_01CJuqpnEcqrpKnrstsS6JpT | m2/v13-1111 | 101d762a7f | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v14 | 066–070 | session_01CJuqppd9j47YPbcJaMr59v | m2/v14-1111 | cc8e23dcb9 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v15 | 071–075 | session_01CJuqpmo3hmUpt6X3KnfQjD | m2/v15-1111 | 44c34b7789 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v16 | 076–080 | session_01CJuqpmpR4G2ngB2uNRomxh | m2/v16-1111 | 6fefe89411 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v17 | 081–085 | session_01CJuqpktoCekLDvjVNeepfk | m2/v17-1111 | a0ad5b4275 | passage train 30 fini, attend le train suivant (RAPPORT poussé) | à archiver |
| M2.v18 | 086–090 | session_01CJuqpnFgLjbVuXBaaE9X7P (PENDING, jamais démarrée) | m2/v18-1111 (créée 11.11 par le chef neuf @2a8b95bc09) | 2a8b95bc09 | rien de fait | à archiver ; ADRESSE REPRISE par une fenêtre neuve Opus 5 qui fait 086–100 + P096-04 |
| M2.v19 | 091–095 | session_01CJuqpo2xtZqnXSzzyt7Kov (PENDING, jamais démarrée) | aucune branche poussée | — | rien de fait | à archiver ; parcours repris par M2.v18 |
| M2.v20 | 096–100 | session_01CJuqpmDxd2DmwhriqmKgsf (PENDING, jamais démarrée) | aucune branche poussée | — | rien de fait | à archiver ; parcours + P096-04 repris par M2.v18 |

Toutes les branches m2/v02…v17 sont poussées avec un RAPPORT et un POINT D'ARRÊT « passage train 30 fini » (vérifié par git ls-remote + git show). v18, v19, v20 n'avaient rien poussé (sessions jamais démarrées).

## Compte total, train 30 @2a8b95bc09 — 85 parcours sur 100 (001–085)
| tranche | fautes | dites corrigées | PROUVÉES | ROUVERTES | pas dans ce train | sans banc (écrit) | ouvertes | décisions |
|---|---|---|---|---|---|---|---|---|
| 001–005 (v01, M2) | 34 | 32 | 19 | 0 | 14 | 0 | 1 | 0 |
| 006–085 hors 026–030 et 076–080 (14 fenêtres, RAPPORT du chef) | 385 | 280 | 27 | 0 | 253 | 1 | 96 | 11 |
| 026–030 (v06 @c652b604d4) | 25 | 22 | 0 | 0 | 22 | 1 (P028-1, aussi « pas dans ce train ») | 3 | 0 |
| 076–080 (v16 @6fefe89411) | 27 | 25 | 2 | 0 | 23 | 2 (F5, P080-7) | 1 | 1 |
| **total 85 parcours** | **471** | **359** | **48** | **0** | **312** | 4 | **101** | **12** |
(v17 a envoyé un « compte corrigé » 04:19Z : le chiffre de 081–085 se relit dans son RAPPORT @a0ad5b4275 au prochain passage.)

## Bloquantes
- P010-1 = P020-F4 (startWache) : PAS DANS CE TRAIN, wagon a/l-horsligne-1111 @854eb12723 (train 31).
- P047-F1 = P027-6 : PAS DANS CE TRAIN, Lot C (a/u-app1-1111, part App 010502ae8d) — train 32.
- 046-1 : PAS DANS CE TRAIN, 31d2471302 sur a/l-supakv-1111 (pas encore de wagon rendu).
- P070-01 : PROUVÉE (ebcdcf4465) ; élargissement P100-06 (7d72ceb85a) PAS DANS CE TRAIN, a/l-horsligne-1111.
- P027-7 : PAS DANS CE TRAIN, b8291863dc sur a/rev-lib-1111 SANS WAGON (signalé par v06).
- P029-3 : PAS DANS CE TRAIN, verte sur le Lot C (477154e540).
- P096-04 : NON JUGÉE (v20 jamais démarrée) → confiée à la fenêtre neuve M2.v18.

## Alertes (déjà routées, à rejuger au train qui porte le wagon)
P055-F1 non couverte par 9ac12b3fd2 · P085-6 restera rouge après fix-lib-3 e787c03a98 · P083-F1 = Lot C + a/l-p083 ensemble · P053-1 en deux moitiés · P036-F1 banc vert mais écran rouge (App.jsx:10992) · 047-F3 n'est pas une faute rouverte (v10, 04:18Z).

## Messages reçus non traités
Aucun : 9 messages (v06 ×4, v16 ×2, v17 ×2, v10 ×1) ackés le 11.11 par le chef neuf.

## Décisions en cours / wagons rendus
Aucune décision portée par ce chef. Aucun wagon (M2.chef-preuves ne corrige rien).

## Plan du chef neuf (quota : chef + 1 fenêtre Opus 5)
1. Archiver M2.v02…v20 (toutes ont fini ou ne sont jamais parties).
2. Une fenêtre neuve M2.v18 (Opus 5) sur m2/v18-1111 : parcours 086–100 sur 2a8b95bc09, puis P096-04.
3. À l'INFO « TRAIN 30 en prod » puis 30b puis 31 : rejeu du DELTA seulement (fautes « pas dans ce train » dont le wagon est fondu), par le chef ou par M2.v18, en lisant le POINT D'ARRÊT de chaque m2/vNN-1111.
