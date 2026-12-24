# C4 · Téléphone : Qualitäts-Cockpit, dates, pages trop longues (24.12.)
Branche `c4/h98-listen-telefon-1224` @ 0625390ede6, base `c4/h98-suite-1224` @ abad7f0c93c. Aucune clé, aucune migration, aucun droit, aucune donnée changée. Entête, menu et barre du bas : rien.

**Texte coupé (360, 414 ; clair et sombre au 360)** : 0 au Qualitäts-Cockpit (38 au banc avant). Un titre ou un lieu trop long prend la ligne suivante. Même règle pour les autres listes « une ligne par chose » du Zwilling et pour les cartes fermées tout en bas.
À savoir : une ligne qui ne tient pas dépasse donc les 56 px de la règle « une ligne par chose » du 23.12., 19:40. Une ligne qui tient ne change pas.

**Mots et dates** : `plan:fahrzeug_bedarf` se lit « Fahrzeug benötigt », et les autres faits du plan en mots (Alle Aufgaben, Überwachung). Jours en 24.12.2026 : Alle Aufgaben, Überwachung, Ziele, Unbestätigt, Tafel du Gf-Cockpit. À l'affichage seulement, la donnée reste telle quelle.

**Hauteur à 360 (but : 6 240 px)**, monde inventé, une centaine de lignes par liste sauf mention :
| Page | Après | Remarque |
|---|---|---|
| Dokumente | 6 122 à 6 248 | noms courants ; la liste « vor einer geplanten Schicht » était exclue de la boîte par sa classe |
| Qualitäts-Cockpit | 5 944 (qm), 5 952 (chefin) | noms courants ; 6 469 avec noms très longs et cent lignes partout |
| Urlaub | 4 690 | tenue par la boîte de CSS-BUERO, rien à ajouter |
| Alle Aufgaben | 4 068 | idem |
| Überwachung | 4 544 | idem |
| Medizinisch | 2 060 | le banc n'a aucune pièce médicale : vérifié dans le code seulement, ses trois listes ont les classes de la boîte commune. À remesurer en production |

Aussi : les boutons collants d'une carte ne couvrent plus son texte dans une liste qui défile ; les Funktionen de la Plansperre glissent en une rangée, la choisie reste visible.

**Réunion** : sans conflit avec suite et listen-stamm. Avec listen et listen-ma, un seul conflit, `scripts/lib/css-kritisch-1221.gen.json` (généré) : `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`.
La branche contient la fin du lot Rentabilität (2d0b4152b45), absente de suite : trois gardes y sont rouges sans elle (app-config-ungelesen, hint-fehler-paie ×2).

**Tests** : les séries ciblées sont vertes, sauf deux rouges déjà sur suite sans mes lignes : `wortlaut-507` et `hotfix-ecrans-bureau-1111/lot1`. Série entière et vrai téléphone : pas faits.
Images : `inventaire/listen-telefon-1224/`.
