# Les lots oubliés, au 26.12., 05:40 · LOTS-RESTES

Demandé par COORD. Compté : les 1 885 sha de `FILE-LOTS-1224.md` (texte d'aujourd'hui et lignes effacées), puis les 1 379 branches bougées depuis le 24.12.
Comparé à la production 644a86c35a8, au 63 (e1918d10de4) et aux sha annoncés pour le 64. La tête du 64 n'est pas poussée : Z0 y est cru sur parole.
Le contenu est comparé ligne par ligne, puis les verdicts déjà écrits (`OUBLIS-TRI-1224.txt`, `BRANCHES.tsv`).

## 1. Vrais oubliés : ni en production, ni au 63/64, ni refusés

| sha | branche | ce qui manque | que faire |
|---|---|---|---|
| **d034b20f720** | c4/wily-trainiert-1225 (MA-1, 26.12. 01:09) | `gefahr1225.js`, jamais écrit dans la file. **Joué dans les essais sur la tête du 63 : « Dario hört um 12 auf » et « elif hört heute um 11 auf » ouvrent « Person entfernen » ; « die Schicht von Arvid am Freitag wieder rein, war raus » ouvre « Person aus dem Plan nehmen » ; « Hexenschuss, komm nicht ausm Bett … » ouvre « Unterkunft melden ».** Rien ne part sans « Ja ». Sur 21 phrases du bureau, la plupart des autres sont déjà justes par un autre chemin. | À réunir au 65 par S5 : seulement les causes qui restent, le reste ferait double |
| **608c91ee5b6** | c4/ma3-saetze-1226 (MA-3) | 180 phrases du chantier réparées. Dans la file, pas dans la liste du 64 | 65 |
| **7715d8abb70** | c4/zwilling-smart-4-1224 (SMART-4) | Le Sakra écrit dans son canal. Dans la file, pas dans la liste du 64. Migration 20261226010100, puis clé `ln:sakra_schreibt_1226` | 65 |
| **6048415a786** | c4/a1-fragen-1226 (A1) | Son 240c3ce1f36 est au 64 (Z2+A1), pas la suite. Écrit dans WILY-ALLE-AUFTRAEGE, pas dans la file | 65 |
| **caaa54a5f1d** | c4/jumeau2-team-ort-1225 (JUMEAU-2, PAGE) | « Frist » au lieu de « Ablauf », le Probetag garde ses nombres. Pas dans la page du 63 (d15356eb101) | LOTS-VILLE, prochaine page |

## 2. Finis sur leur branche, jamais annoncés sur le bus (à demander à leur fenêtre)

| sha | branche | quoi |
|---|---|---|
| 6c7919b430b | c4/fonctions-2-ohr-1225 (25.12. 23:13) | Une nouvelle oreille sur l'appareil, clé éteinte. Sans doute remplacée par ec937dc84a1 (oreille du serveur, en production) ; FONCTIONS-2 le confirme |
| 3b7fdf58350 | c4/a4-wily-fragen-1226 (04:52) | Questions de Wily, maisons et Baustellen |
| 7beb90c8371 | c4/zwilling-smart-2-1224 (04:22) | Wily entier dans Team, clé `team:wily_alles_1226` éteinte |
| ad53d3ca96e | c4/live-alle-profile-1226 (05:04) | Temps réel, tous profils ; contient une migration 20261224024000 |
| a564414c0b3 | c4/jumeau3-gleichwertig-1226 (05:02) | Suite de 0673d8386bc, qui est au 64 |
| 71561ce0e4c et 00e49f12e45 | c4/jumeau3-dossier-telefon-1225, c4/jumeau1-ruhe-1224 (PAGE) | Les pages les plus neuves de JUMEAU-3 et JUMEAU-1 |

## 3. Attendent un mot du Chef, donc pas oubliés

- e3a244494f6 (20261224001700), e2158bba1a0 (20261224003200), a50d3eeb1c0 (20261224004100), 4db4ce33b8c, ef5bead0580 : droits.
- 7f800341b42 (K7, 20261226010200 et 20261226010300) : pièces hors de la base.

## 4. Déjà prévu

- 55bf347a302 (MA-TELEFON, PT409) : au 64/65. La branche a avancé depuis : 57bf16b07ba.

## 5. Contrôlés et rien à faire

Le contenu est en production, ou une version plus neuve l'est : 0435e57e58a, 1589e9bfa6f, 24c65c94d01, 288463be688, 3bbc6403883, 462d1d3f5ae, 488ada20abf, 4ce353dee39, 506e683255f, 530c362e66f, 6f031b78936, 76c8901e6cc, 7a2b3c005ba, 8cba47decc3, b4806b14fc5, b5b135a01bf, e71aaeb83e5, e8c52ece94e, f2616ac9197, ff55bfa83f3, ff7b273f9fa, 45afa0662bb, 85b01834586, b4d287022b9, 3e28c414072, 35c639d8b2d.
Retirés par décision : 05436c62443, 91dc750c0a2, 187186bb64e.
