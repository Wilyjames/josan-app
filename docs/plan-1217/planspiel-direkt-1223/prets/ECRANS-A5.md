# Écrans du Lohn, avant et aujourd'hui · A5 (24.12.)

Comparé : a638160e5ba (clés d'alors) et e693a0bb127 (clés d'aujourd'hui), app montée, mêmes données inventées, profils Geschäftsführung et Lohn, 1440 et 390, chaque onglet ouvert. Hauteurs en px depuis le haut.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Lohn-Monat, « Lohnkosten für die Statistik », « Aggregat ablegen », Tag · Woche · Monat · Quartal · Jahr | 160 | 2 218, sous la liste | css:info_unten_1223 | oui, à 166 · f5afe7c26bf |
| Lohn (automatisch), Prüfassistent : « Nach Ursache », « Nach Person », les causes | entier | dans une boîte de 24rem, presque tout caché | css:info_unten_1223 | oui, entier (1 170, rien à faire défiler) · f5afe7c26bf |
| Lohn (automatisch), le mois lui-même | environ 1 058 | 1 051 avec la boîte, 2 170 sans elle | ce que le Prüfassistent a gagné depuis | à 1 557 : ces ajouts se rangent côte à côte (`lohnAutoZiele.css`), rien n'est retiré |
| Anträge › Vorschuss, Tausch, Check-in | là | là | | rien à remettre |
| Anträge, carte du Zwilling : « Stunden im Spiel », « Prognose noch nicht berechnet » | là | partis | nouvelle carte du Zwilling | pas à moi (Zwilling) |
| Lohnabrechnungen, Mitarbeiter-Verlauf, Nachweis, Büro, Postfach, Abzüge, Klärung, Konditionen, AZK, Stundenlöhne, Zuschläge | là | là : mêmes champs, même nombre ; ils ont gagné un nom | | rien à remettre |
| Lohn-Monat au téléphone | tableau | une carte par personne | pas cherchée ; feuilles du téléphone | rien : chaque valeur est là. À CSS-TELEFON de juger |
| Longues listes (AZK, téléphone) | étirées | dans leur boîte | ordre du Chef, 24.12. | gardé |
| Nouvel onglet « Einstellungen » | — | là | | gardé |

**Branche** : `c4/lohn-ecrans-1224` @ f5afe7c26bf : la version h111 et `c4/ecrans-remis-buero-1224` @ 3f80f62895e réunies. Différence avec la feuille de CSS-BUERO : elle gardait la boîte de 24rem pour tenir le mois en haut ; ici la boîte part. 480 fichiers de tests, tous verts. Aucune clé, aucune migration.

**Pas vu** : 768 et 1024, les autres profils, la page « Einstellungen » du Lohn (elle n'existait pas avant).
