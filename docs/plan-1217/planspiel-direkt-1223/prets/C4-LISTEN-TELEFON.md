# C4 · Téléphone : Qualitäts-Cockpit, dates, pages trop longues (24.12.)
Branche `c4/h98-listen-telefon-1224` @ 5ccaf103d89, contient `c4/h98-naechste-1224` @ 99464d27f90 et `c4/h98-listen-1224` @ e30e8ca0805. Aucune clé, aucune migration, aucun droit, aucune donnée changée. Entête, menu et barre du bas : rien.

**Texte coupé (360, 414 ; clair et sombre au 360)** : 0 au Qualitäts-Cockpit (38 au banc avant). Un titre ou un lieu trop long prend la ligne suivante. Même règle pour les autres listes « une ligne par chose » du Zwilling et pour les cartes fermées tout en bas.
À savoir : une ligne qui ne tient pas dépasse donc les 56 px de la règle « une ligne par chose » du 23.12., 19:40. Une ligne qui tient ne change pas.

**Mots et dates** : `plan:fahrzeug_bedarf` se lit « Fahrzeug benötigt », et les autres faits du plan en mots (Alle Aufgaben, Überwachung). Jours en 24.12.2026 : Alle Aufgaben, Überwachung, Ziele, Unbestätigt, Tafel du Gf-Cockpit. À l'affichage seulement, la donnée reste telle quelle.

**Hauteur à 360 (but : 6 240 px)**, monde inventé :
| Page | Noms courants | Noms très longs | Remarque |
|---|---|---|---|
| Baustellen-Postfach | 6 045 | 6 387 | parti des 6 958 de CSS-BUERO ; la recherche reste, les autres filtres s'ouvrent au toucher (« Filter (n) » dit combien sont posés) |
| Dokumente | 6 024 | 6 146 à 6 224 | la section « vor einer geplanten Schicht » était exclue de la boîte ; elle défile dès la deuxième carte |
| Qualitäts-Cockpit | 5 820 (qm), 5 828 (chefin) | 5 944 ; 6 469 avec cent lignes partout | chaque liste dans une boîte plus basse |
| Urlaub | | 4 690 | cent lignes par liste ; tenue par la boîte de CSS-BUERO |
| Alle Aufgaben | | 4 068 | idem |
| Überwachung | | 4 544 | idem |
| Medizinisch | | 2 060 | le banc n'a aucune pièce médicale : vérifié dans le code seulement, à remesurer en production |

Aussi : les boutons collants d'une carte ne couvrent plus son texte dans une liste qui défile ; les Funktionen de la Plansperre glissent en une rangée, la choisie reste visible.

**Réunion** : au pire un conflit sur `scripts/lib/css-kritisch-1221.gen.json` (généré) : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`.
La branche contient la fin du lot Rentabilität (2d0b4152b45).
Gardes remises au vert : `css-seitenweit` et `t3-zentrale-regeln` (deux lignes de t3-zentrale.css).

**Tests** : les séries ciblées sont vertes, et les deux rouges qui venaient de suite (`wortlaut-507`, `hotfix-ecrans-bureau-1111/lot1`) sont verts après la réunion. Série entière pas lancée ici (demande de COORD4) ; vrai téléphone : pas fait.
Images : `inventaire/listen-telefon-1224/`.
