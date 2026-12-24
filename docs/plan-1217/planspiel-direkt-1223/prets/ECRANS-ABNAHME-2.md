# Inventaire ABNAHME-2 : Verwaltung, Stammdaten, Dateien, Einstellungen, Konten (24.12.)

AVANT a638160e5ba, clés du 22.12. APRÈS e693a0bb127, clés allumées le 24.12. (COMPTE-CLES-1224.tsv). App montée, mêmes données inventées.
Profils : Geschäftsführung et Verwaltung à 1440 et 390 ; Administrator à 1440 (et 390 pour Mein Konto). Relevés comparés : titres, onglets, tableaux, boutons, champs. Images regardées : Stammdaten (haut de page), Speicher, Datencenter, Konto, Verlauf, Urlaub, Kosten.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Stammdaten › Arbeitszeitregelung an / aus (1440) | en haut | descendu, tout en bas | `css:info_unten_1223` (57bf486e681) | 3f80f62895e (CSS-BUERO), sans clé |
| Stammdaten › Planung nach Vertrag, avec « Speichern » (1440) | déjà en bas le 22.12. ; en haut avant le 21.12. | tout en bas | `css:neu_unten_1221` | **c56894a326d**, clé `stammdaten:wie_vorher_1224` : de nouveau en haut |
| Stammdaten › Parameter, soziale Medien, Pausenregel, Funktionen, Doppelfunktionen, Kombinationen, Kunden, Adressen, Nachweise, PSA (1440) | juste après Excel | descendus d'environ 2 900 px : deux cartes neuves au milieu | `einstellungen:was_fehlt_1223`, `stammdaten:liste_einlesen_1223` | **c56894a326d** : les deux cartes en bas, fermées, entières |
| Stammdaten › tableau Mitarbeiter (1440) | Eintritt entier, début de E-Mail | Eintritt coupé, E-Mail hors du cadre | feuille « longs noms » (ffd33d1bce8), sans clé | **c56894a326d** : 28 signes, plus large seulement pour un nom plus long |
| Stammdaten (390) | 55 000 px, tout ouvert | sections fermées sur une ligne, Mitarbeiter ouverte | ordre du Chef du 24.12. (huit écrans au plus) | laissé ; les deux cartes neuves vont en bas avec la clé |
| Büro-Personal, Baustellen-Adressen, Vertragsstunden | là | là, une colonne de plus chacun (Arbeitstage, Bundesland, Neu eintragen) | ajouts | rien à remettre |
| Rechte (Administrator, trois matrices) | derrière « Rechte anzeigen » | pareil | | rien |
| Speicher | là | là ; « Alle empfangenen Uploads löschen » demande en plus si les LN partent aussi ; « App neu laden » remplace « App-Cache leeren & neu laden » | ajout, mot changé | rien |
| Datencenter, neuf onglets, Papierkorb, Kategorien, Details, Bearbeiten | là | là ; à 390 la longue liste défile dans sa boîte | ordre du Chef du 24.12. (00:51) | rien |
| Dokumentation | là | là | | rien |
| Urlaub (Verwaltung) | là | là ; à 390 la liste défile dans sa boîte ; une explication descend sous le tableau | mêmes ordres | rien |
| Bestätigungen, Kosten | là | là ; une explication de Kosten descend | « informations en bas » | rien |
| Mein Konto : Zugang, Mitteilungen, Anzeige, Team & Rollen (comptes inventés, « Rollen » ouvert) | là | là ; « Reset » s'appelle « Passwort zurücksetzen » | mot changé | rien |
| System-Health (Administrator) | là | là | | rien |
| Meine Aufgaben | là | là | | rien |
| Bas de toutes ces pages | bande « Josan denkt mit », bouton « Lage öffnen » | une ligne « Am dringendsten … », qui dit le point le plus urgent, et « Im Digitalen Zwilling zeigen » | remplacée partout, pas propre à mes modules | constaté, laissé à COORD4 |

## Vu et non vu
- Vu, clé allumée, c56894a326d, sans `css:info_unten_1223`, `seite:ein_block_1224` ni `planung:kasten_fluss_1121` : Stammdaten à 1440 et 390. Images : Verwaltung aux deux largeurs. Relevés : Geschäftsführung, Administrator, Einsatzleitung.
- « Ausgefüllte Liste einlesen » n'existait pas le 22.12. : elle n'a pas de place d'avant, elle reste en bas, fermée.
- `neu-unten-1221.test.jsx` (« App.jsx non touché ») est rouge sur la production 5377c162bdf sans mon lot : pas causé ici.
- Non fait : tablette ; écriture dans ces écrans ; clic sur Löschen, Deaktivieren, Passwort zurücksetzen.
- `ein-block-1224.test.jsx` (Chromium) ne démarre pas sur ce banc.
- Un relevé avait laissé croire que « Baustellen-Postfach » ne s'ouvrait plus depuis le Datencenter : faux, la page s'ouvre en 0,3 s, le script lisait trop tôt.
