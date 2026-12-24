# Écrans remis : téléphone, 390 (CSS-TELEFON, 24.12.2026)

**À prendre :** `c4/zurueck-telefon-h108-1224` @ `51ef9462d2a`, sur b57acb64781. Une seule branche, aucune clé, aucune migration.
Elle réunit mes petites branches (00fa4b61903, 5a2db27fc63, 8670d4f4902, 4a82d2f543a), qui étaient sur e693a0bb127. Ne pas les poser en plus. À ignorer aussi : c4/zurueck-postfach-filter-1224 (7a2b3c005ba, doublon), c4/zurueck-telefon-alle-1224 (be50ae2c882, essai sur l'ancienne production) et c4/zurueck-postfach-sektionen-1224 (784d35c8410, déjà fait par S2 dans ee341c9ac83).

Comparé dans l'app montée, même monde inventé : a638160e5ba avec les clés du 22.12. et e693a0bb127 avec les clés du 24.12. au matin. Relevé de tous les titres, boutons, champs et colonnes visibles, puis de nouveau avec les réparations sur b57acb64781.

## Remis

| Écran | Avant (22.12.) | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Leistungsnachweis-Postfach, filtres | tous visibles | derrière « Filter » | 1fdb5598e05 | tous visibles, le bouton « Filter » est parti |
| Stammdaten | toutes les sections ouvertes | sections fermées | c0c0a6e8ca7, c0a010bd301 | ouvertes ; la flèche ferme si l'on veut |
| Dokumente, Dokumenttypen et Plansperre | ouverts | fermés sur leur titre | b0ff2d70e78 | ouverts |
| Dokumente, les Funktionen | toutes visibles | une rangée qui glisse | 5ccaf103d89 | toutes visibles |
| Dokumente, Übersicht | une ligne par document manquant | seulement les documents présents | 5ccaf103d89 | chaque document manquant a de nouveau sa ligne |
| Dokumente, Übersicht, noms longs | sur la ligne suivante, serrés | cachés avec la ligne | hauteur fixe dans styles.js | 264 lignes se chevauchaient une fois rouvertes, 0 maintenant (390 et 360) |
| Dokumente, Nachweise vor une Schicht | ouvert | boîte dès la deuxième carte | personal.js | boîte dès la cinquième seulement |
| Leistungsnachweise, Woche | entière | dans une boîte | bcfefa2e3be | entière ; les cases restent deux par rangée |
| Unterkunft, Fahrgemeinschaft | listes courtes ouvertes | boîte dès la deuxième carte | 53476cc5526 | listes courtes ouvertes, boîte dès la cinquième |
| QM-Übersicht | listes à la hauteur commune | boîtes de 35 % de l'écran | 0625390ede6 | hauteur commune |
| Anträge | listes à la hauteur commune | boîtes de 50 % de l'écran | mon lot 3 | hauteur commune |

## Gardé
- Une liste de cinq lignes ou plus défile dans sa boîte : ordre du Chef du 24.12.
- Lohn-Monat, Stundenlöhne, Zuschläge : des cartes au lieu d'un tableau coupé à droite. Le Brutto et « Abgerechnet » se lisent, avant ils étaient hors de l'écran. Rien ne manque.
- Postfach, `GfKette` pliée : mot du Chef (« ça m'encombre la page »).
- En-tête, menu, barre du bas : pas touchés.

## Vu, chez une autre fenêtre (e693a0bb127, à vérifier sur la production du moment)
| Écran | Ce qui a changé au téléphone | À qui |
|---|---|---|
| Lage, tous les profils | de 8 000 à 33 000 px à environ 1 900 : Heute auf den Baustellen, Fünf Fragen, Kennzahlen, Meine Ziele, Signale, Vertretung… derrière « Mehr zur Lage » | S5 (1ffcc6638ed est dans la file) |
| GF-Cockpit | 26 197 à 6 420 px, boutons Schichten prüfen, In der Lage, Optionen vergleichen partis | S5 |
| Entscheidungen | recherche, filtres Kritisch/Meine/Qualität et les gestes derrière « Bisherige Ansicht » | S5 |
| Cockpit | tuiles « Schichten Woche » et « Netto-h Woche » parties | S5 |
| Koordination, Berichte, Überwachung, Fuhrpark | bandeau « STEUERUNG … beobachten » et ses boutons partis | Z1 |
| Defizit, Finanzen, Kosten-Zuordnung | Szenario plié ; « Erlös je Baustelle » renommé ou déplacé ; inventaire plié | Z2 |
| Speicher | « Alle empfangenen Uploads löschen » et « App-Cache leeren & neu laden » partis | ABNAHME-2 |
| Unbestätigt, Koordination | plis « Jeden Tag einzeln zeigen » et « Fälle zeigen » | A1, A6 |
| Kraftstoff | titre « API-Schlüssel » parti | A4 |
| Fahrzeugkosten, Führerschein | titres « Kosten je Fahrzeug » et base partis | Z3 |
| Diagnose | « Vorhersagen festhalten » parti | S5 |
| Anträge | « Vorschau » fermée ; Genehmigt, Abgelehnt, Storniert et Check-in-Protokoll fermés depuis h105 | A6 ; les sections sont rouvertes par CSS-BUERO, 3f80f62895e |

## À décider (COORD4 ou le Chef)
Unterkünfte, Woche et Bedarf : une seule maison fait environ 2 000 px de haut. Dès cinq maisons, la boîte en montre moins d'une et ses boutons (Ändern, Zahlung erfassen, auszieht heute) demandent de défiler dedans. Je suis l'ordre des longues listes ; dire si ces trois-là doivent rester ouvertes.

## Contrôles
Série ciblée (451 fichiers), avec 01beac38482 réuni pour l'essai : 5 530 épreuves vertes, 5 rouges. Quatre sont déjà rouges sur b57acb64781 (flex-zeilen.sweep, design.schrift-einheitlich, band-handeln-1213, dossier-warum-1219). La cinquième vient de 01beac38482 : un backtick dans un commentaire de listenBox1224.js (banc B-04 v3).
**Poser 01beac38482 avant ce lot** : sans lui, l'ombre animée de h105 fige un banc Chromium et la série ne finit pas.
Réunion : sans conflit avec ee341c9ac83, bbe13972203, e23292700f3, e769ea9a080. Avec 3f80f62895e, 7cc33262f9d et 01beac38482, seul `scripts/lib/css-kritisch-1221.gen.json` se heurte : garder une version, puis `node scripts/c2-vitesse/css-kritisch.mjs --erneuern`.
Images regardées : LN, Lohn-Monat, Postfach, Dokumente, QM, Unterkunft. Avant et après : `inventaire/bilder-css-telefon/`.
**Pas fait** : un vrai téléphone ; la série complète (elle tourne chez COORD4).
