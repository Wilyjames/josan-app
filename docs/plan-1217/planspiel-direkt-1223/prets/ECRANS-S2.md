# Écrans remis : Nachrichten, Team, Aushänge, Baustellen-Postfach (S2, 24.12.2026)

**À prendre, dans la file :** `c4/s2-ecrans-h108-1224` @ `ee341c9ac83`. `c4/s2-ln-karte-oben-1224` @ `bbe13972203` ne se pose plus : `css:info_unten_1223` est éteinte depuis 08:13 et la carte est revenue en haut sans lui.

Comparé dans l'app montée : a638160e5ba avec la carte des clés du 22.12. 08:16, et e693a0bb127 avec celle d'aujourd'hui. Mêmes données inventées. Les quinze profils du bureau, à 1440 et à 390 : Team (liste des chats) et Baustellen-Postfach. Les rubriques et les fils du Team : Geschäftsführung seulement, à 1440, et trois fils à 390.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Team, liste des chats | lignes de 70 px, les Baustellen se voient | lignes de 88 px, les Baustellen sont poussées dehors | 31289c67ad2, sans clé | oui |
| Team, page | remplit l'écran, ne bouge pas | la page glisse de 72 à 80 px et l'en-tête du chat sort | bouton « Im Digitalen Zwilling zeigen » posé sous le Team | oui, le bouton n'est plus sous le Team |
| Postfach au téléphone : Kraftstoff & Tankbelege, Material, Material vor Ort, Fotos, Ereignisse, Kommunikation, Unterkunft, Fahrgemeinschaften | ouverts | fermés sur leur titre | sections `falte` du 24.12., sans clé | oui, tous ouverts |
| Postfach, LN attendus | une ligne par jour | une ligne par Baustelle, les jours sous « Warum? » | `ln:postfach_je_baustelle_1223` | les jours se lisent de nouveau sans clic ; la ligne par Baustelle et son bouton restent |
| Postfach au téléphone : « Dokument hinzufügen » | ouvert | fermé sur son titre | h105, sans clé | oui |
| Postfach au bureau : la carte des LN attendus | en haut | tout en bas | `css:info_unten_1223` | oui, décision de COORD4 du 24.12. ; elle n'avait pas de bouton de travail avant, « Baustelle öffnen » est nouveau |
| Team : Benachrichtigungen, Postfach, Aufgaben, Anträge, Anforderungen, Anfragen, Einstellungen, Schwarzes Brett, Alle Mitarbeiter, Sakra-Kanal, fil d'une personne, fil d'une Baustelle | là | là | rien | rien à remettre |

**Laissé, à décider ou chez une autre fenêtre**
- Dans h105, une ombre grise couvre le bas de la carte des LN attendus alors que rien ne défile. Le lot 01beac38482 de CSS-BUERO, dans la file, l'enlève (vu à 1440).
- Postfach au téléphone : les filtres de la liste des LN sont derrière « Filter ». Même composant que le LN-Postfach, donc à LOTS-RESTES.
- Team : « … warten auf Antwort » et « Ohne Antwort seit … » (`komm:ohne_antwort_1223`) sont nouveaux et prennent de la place : 154 px de plus au-dessus des Baustellen à 1440, avec trois personnes qui attendent. Gardé.
- Carte du Zwilling du Postfach : la case « Stunden im Spiel, nicht gemessen » n'est plus là. Elle ne disait rien.

**Dans le code** : depuis le 14.12., aucun autre titre ni bouton de ces modules n'est parti ; seuls des textes ont changé.

**Bancs** (réuni avec h108) : 193 fichiers, 1 930 épreuves vertes, 1 rouge déjà là sur b57acb64781 (`flex-zeilen.sweep`). `audit2-f2-kein-nacktes-lazy` est vert depuis h105, rien à faire. Trois attentes du banc des LN par Baustelle suivent le nouveau texte.

**Profils** : à part les nombres de la cloche et le bandeau de Josan, les quinze profils perdent et retrouvent les mêmes choses.

**Pas fait** : vrai téléphone ; l'app du Mitarbeiter (MA-TELEFON) ; l'app montée du 14.12. (comparée dans le code seulement).

---

# Unterkunft, Fahrgemeinschaften, Einstellungen (S2, 24.12.2026, deuxième partie)

**À prendre, dans la file :** `c4/s2-module-1224` @ `64b8b2af3c1` et `c4/s2-flex-antrag-1224` @ `38cef096a40`. Aucune clé neuve, aucune migration.

Comparé dans l'app montée, mêmes données inventées : a638160e5ba (clés du 22.12.) contre 5377c162bdf + mon lot (clés de production, avec `css:info_unten_1223`, `planung:kasten_fluss_1121` et `seite:ein_block_1224` éteintes), à 1440 et à 390.
- Unterkunft et Fahrgemeinschaft : Geschäftsführung avec les onglets de chaque page ; première vue pour les autres profils qui les ont (Administrator, Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Verwaltung, Fuhrpark, QM).
- Stammdaten : les cinq profils qui l'ont, plus la Geschäftsführung. Mein Konto : dix profils à 1440 ou 390. Speicher : Geschäftsführung.
- Dokumente, Datencenter, Dokumentation : première vue et trois onglets du Datencenter, Geschäftsführung seulement (la suite est à Z5). Kunden est à RECETTE.

| Écran | Avant | Aujourd'hui | Remis |
|---|---|---|---|
| Stammdaten au téléphone | rubriques ouvertes | fermées sur leur titre (page de 62 290 px devenue 5 722) | oui, toutes ouvertes ; un toucher les ferme |
| Stammdaten au téléphone, heures par semaine | toutes les personnes | 5, puis « Alle Mitarbeiter zeigen » | oui, toutes |
| Stammdaten, « Was fehlt » et « Ausgefüllte Liste einlesen » (neufs) | n'existaient pas | au-dessus, ils poussaient le reste d'environ 3 000 px | placés après les rubriques d'avant, avec un bouton de saut en haut |
| Dokumente au téléphone : registre des types, Plansperre | ouverts | fermés | oui |
| Anträge sur tablette (768) | — | texte écrasé à 109 px à côté du bouton : c'était l'écran, pas le banc | oui, 281 px ; `flex-zeilen.sweep` 14 sur 14 |
| Unterkunft, tous les onglets | là | là | rien à remettre. L'ancre `unterkunft.neue-anfragen` est là, à la même hauteur |
| Fahrgemeinschaft, tous les onglets | là | là | rien à remettre |
| Mein Konto, Speicher | là | là | rien à remettre |

**Ce qui paraît parti mais ne l'est pas**
- « Neue Anfragen von Mitarbeitern » s'appelle « Eingeplant, noch ohne Unterkunft ». Les nombres changent (34 devient 32 : deux personnes ont une chambre).
- « Automatische Prüfung » d'Unterkunft arrive quelques secondes après la page.
- Tableaux au téléphone : les titres de colonnes sont écrits dans chaque carte.
- « Alle einladbaren einladen (0) » montre « – » tant que les comptes ne sont pas lus.

**Laissé, à savoir**
- Unterkunft, profils qui lisent seulement (Teamleiter, Fahrgemeinschaft, QM) : les champs vides pour saisir une offre n'y sont plus. Ces profils ne pouvaient déjà rien enregistrer. Gardé.
- « Planung nach Vertrag » et la carte du Zwilling restent tout en bas (ordre du 21.12.) ; les rubriques neuves de Stammdaten sont au-dessus, donc elles sont environ 3 000 px plus bas à 1440.

**Bancs** : 542 verts, puis 69 verts sur les pièces corrigées. Un rouge déjà en production : `design.schrift-einheitlich`, taille de 14 px dans `lib/maSchrift1224.js`.

**Pas fait** : vrai téléphone ; onglets d'Unterkunft et de Fahrgemeinschaft pour les autres profils que la Geschäftsführung.
