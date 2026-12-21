# Interrupteur `read_from["durchfuehrung.befehl_ueberschreibungen"]` — FAUTE-A2-partiels-26 (M2.a2-durch, 13.11.2026)

Code : `src/lib/befehle.metier.js` (`durchfuehrungAbschliessen.rechte` ; `durchfuehrungUeberschreibungAn` en fin de fichier) ; `DurchfuehrungBoard.jsx` passe `overrides` (les mêmes surcharges que son `darf`).
Banc : `src/__tests__/m2-a2-durch-1113/befehl-ueberschreibungen-schalter.test.js` (AUS, EIN, EIN sans surcharge).
Aucune migration. Côté client seulement.

## Ce que c'est
L'écran de la Durchführung juge le droit avec les surcharges des Stammdaten (Stammdaten › Schreibrechte). La commande `durchfuehrungAbschliessen` jugeait sans elles. Les deux portes ne disaient pas la même chose.

## AUS (défaut)
La commande juge comme avant : rôle standard du domaine `durchfuehrung`, surcharges ignorées.

## EIN
La commande juge avec les surcharges, comme l'écran. Sans surcharge posée : rien ne change.

## Qui perd quoi
Seulement là où une surcharge des Stammdaten RETIRE le domaine `durchfuehrung` à un profil : ce profil perd aussi la commande (il avait déjà perdu le bouton à l'écran). À l'inverse, un profil AJOUTÉ par surcharge gagne la commande, que l'écran lui montrait déjà.
À vérifier avant l'allumage (lecture seule, par le coordinateur) : les Stammdaten portent-elles une surcharge `schreibrechte.durchfuehrung` ? Sans elle, EIN ne change rien.

## Basculer
`… value || '{"durchfuehrung.befehl_ueberschreibungen":"an"}'::jsonb …` ; retour : `value - 'durchfuehrung.befehl_ueberschreibungen'`.
Aucun texte neuf.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „fahrgemeinschaft“ (Standard: Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Fuhrpark, Qualitätsmanagement; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:6042` (`view==="fahrgemeinschaft"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
