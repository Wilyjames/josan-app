# stammdaten:liste_einlesen_1223 — la liste « Fehlende Daten » revient dans l'app (compte 2, C2-EINSTELLEN, 23.12.2026)

**Clé** : `read_from["stammdaten:liste_einlesen_1223"] = "an"`, **livrée AUS** (absente). Lue dans `src/modules/stammdaten/listeEinlesen/schalter.js`.
**Migration** : aucune. **Rückweg** : clé AUS, le bloc disparaît ; ce qui est écrit reste, avec son journal.

**AUS** : Stammdaten d'hier ; rien n'est monté ni lu.

## Clé AN
Un bloc « Ausgefüllte Liste einlesen » dans Stammdaten.
1. On choisit le fichier Excel. Il se lit sur l'appareil, il ne part nulle part.
2. « Das ändert sich » : ancienne valeur, nouvelle valeur, par feuille. Ce qui est faux dit pourquoi (date passée, PLZ à quatre chiffres, Kennung inconnue).
3. Une personne dit Ja pour chaque feuille.
4. Chaque valeur part par la fonction de son écran habituel. Si la fiche a bougé entre-temps, rien n'est écrit pour cette ligne.
5. Le Verlauf garde une ligne par valeur et une par feuille. « Rückgängig » remet les anciennes valeurs, tant que la page reste ouverte.

**Qui** : Geschäftsführung et Administrator ; la feuille Mitarbeiter aussi la Verwaltung, Fahrzeuge aussi le Fuhrpark. Le serveur garde ses propres droits.

## Ce que l'import ne fait jamais seul
- **Un départ** : il ouvre la fiche, une personne inscrit l'Austritt.
- **Un contrat déjà posé et différent** : il touche la paie et demande une date ; à faire dans l'écran Lohn. Un contrat encore vide est rempli.
- **Archiver une Baustelle** qui ne continue pas : dit, pas fait.

## Bon à savoir
- La « Kennung der App » décide, jamais le nom. Cellule vide ou « unbekannt » : rien ne change. Une formule sans valeur calculée compte comme vide.
- Prix : si la case est vide et que « Stand » dit « Vorschlag gilt », la proposition est reprise et marquée comme telle.
- Un Nachweis avec une nouvelle date repart « noch nicht kontrolliert », comme à la saisie à la main. « Rückgängig » remet la date, pas le contrôle : il faut contrôler de nouveau.
- `probe.bett` et `probe.wechsel` vont dans les Standardwerte « Preis einer Nacht je Person » et « Ersatzfahrzeug je Tag » (migration 20261223150400 ; effet avec `standardwerte:rechnen_1223`).
- Heures par semaine et Bundesland valent dès le 1er du mois en cours ; l'aperçu montre la date.

## Empfehlung
**Empfehlung: an**, quand le Chef a rendu sa liste.
