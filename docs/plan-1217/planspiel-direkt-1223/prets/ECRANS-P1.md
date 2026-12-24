# Écrans de P1 : Projekte, Projektierung, Sicherungspläne (24.12.2026)

Avant = a638160e5ba avec la carte CLES-PROD-1222-0816 ; aujourd'hui = e693a0bb127 avec les clés de COMPTE-CLES-1224. App montée, données inventées (7 projets dont 4 Büro, 12 LN, 1 Projektierung), Chefin et Projektmanager (Projekte), Chefin (Projektierung), 1440 et 390.

| Écran | Avant | Aujourd'hui | Cause | Remis |
|---|---|---|---|---|
| Fiche d'un projet, 1440 et 390 | aucun LN préparé | pareil | la liste n'existait que dans le LN-Postfach, onglet « Projekte » | **ajouté** : c4/ecran-projekt-ln-1224 @ 8ad0355d9d5 |
| Projekte, liste, 1440 | les 7 cartes | 4 cartes, puis une boîte qui les coupe | listenBox1224.js, sans clé | c4/ecran-projekte-liste-1224 @ 6f854cd574b |
| Projekte, liste, 390 | page de 4905 px | la boîte commune des longues listes, 2868 px | ordre du Chef du 24.12., 00:51 (« une liste défile dans sa boîte ») | non, voulu |
| Projektierung, « Kontrolle des Wochenplans », 1440 et 390 | les 55 Schichten sans Sicherungsplan | 10, puis « Alle anzeigen (55) » | 01cbbaa8fd8, sans clé | c4/ecran-projektierung-1224 @ 0772ca52dcd : les 55, dans une boîte, sans clic |
| Dossier, « Prüfen und freigeben » et « Alle Funktionen » | « Personen je Schicht aus dem Sicherungsplan » | parti | 01cbbaa8fd8, sans clé | même branche, en bas de la page |
| Dossier, « Ergebnis » et « Personal » | la même carte tout en haut | en bas, le résultat d'abord | b84813d972c | non : informations en bas, voulu par le Chef |
| Fiche d'un projet, « Verlauf », 390 | toutes les semaines dans la page | la boîte commune | ordre du Chef du 24.12., 00:51 | non, voulu |
| Fiche d'un projet, « LV importieren (JSON) » | là | s'appelle « Leistungsverzeichnis einlesen », même endroit | nom plus clair | gardé |
| Bande « Zwilling · Projekte » | case « Stunden im Spiel : nicht gemessen » | case partie, les points et les boutons sont là | elle ne disait rien | gardé |
| LN-Versand (E-Mail) | les réglages en premier | « Stand des Versands » par projet d'abord, les réglages dessous | nouveau, dit ce qui manque | gardé |

« Josan denkt mit » : l'ancienne grande carte est une ligne aujourd'hui sur tous les écrans ; elle appartient à S5, pas comparée ici.

Les trois branches réunies, revues dans l'app montée à 1440 et 390 : les remises se voient, la réunion se fait sans conflit. « Von Hand erfassen » : tout ce qui était visible avant l'est encore.

**Pas essayé** : un vrai Sicherungsplan de client, 5dbcd8167ea et 14.12.

## Tête unique (09:00, Berlin)

c4/ecrans-p1-1224 @ 7b4bff24135 sur h128 remplace les trois branches ci-dessus. Le tableau des Schichten sans Sicherungsplan est entier au bureau, dans sa boîte au téléphone. La liste des Projekte vient de 4fe5c742190 (CSS-BUERO). « Öffnen » mène à l'onglet « Vorbereitete LN der Projekte » ; compté à l'écran pour un projet : 3 des deux côtés.

**Vérifié ensuite**, a638160e5ba contre c4/projekte-nacht-1224 (contient c4/ecrans-p1-1224), 1440 et 390 : la fiche d'un projet chez Administrator, Teamleiter, Statistiker, LN-Management et QM ; un Sicherungsplan d'essai en PDF (données inventées, 5 pages), importé puis lu sous Ergebnis, Personal und Material, Prüfen und freigeben, Alle Funktionen. Rien n'a disparu, hors ce que le tableau garde. Statistiker et Projektmanager voient les LN préparés sans « Öffnen » : ces profils n'ont pas l'écran des LN.
