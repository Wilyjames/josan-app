# Écrans remis : Nachrichten, Team, Aushänge, Baustellen-Postfach (S2, 24.12.2026)

**À prendre, dans la file :** `c4/s2-ecrans-h108-1224` @ `ee341c9ac83`, puis `c4/s2-ln-karte-oben-1224` @ `bbe13972203` (les deux sur b57acb64781). Aucune clé neuve, aucune migration.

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
