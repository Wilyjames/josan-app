# `planspiel:bisher_orte_1224` — les écrans de l'ancienne ville, depuis la nouvelle

**À allumer avec le lot** (C4-LOTS-VILLE, 24.12.2026, ordre du Chef : « toutes les fonctions des versions 1 et 2 doivent être là »). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : une partie des versions 1 et 2 (Steuerpult par Ablauf, Rundgang der Prüfungen, Pilot, Verdikte, Quartiere, Liste, Kennzahlen mit Nenner, Lektion, Tausch, Josan) ne s'ouvre que par « Bisherige Ansicht », tout en bas de « Mein Überblick ».
- **AN** : dans la nouvelle ville, sous « Betrieb », « Aus der bisherigen Stadt » : une ligne par endroit. Un clic ouvre l'ancienne ville à cet endroit. Les mêmes mots se trouvent aussi dans « Alles finden ».
- Qui voit quoi ne change pas : Rundgang et Pilot chez la direction et l'Administrator seulement ; les réglages restent jugés par le serveur ; ni Mitarbeiter ni Sakra n'ont la liste.
- Il faut aussi `nav:zwilling_modul_1224` et `zwilling:nach_planspiel_1223` (déjà allumées).

**Retour** : `aus`. **Code** : `src/modules/planspielFassung/einstieg/bisher.js`, page `seite/bisherige.js`. **Bancs** : `src/modules/planspielFassung/einstieg/__tests__/bisher-1224.test.js` ; app montée : `scripts/planspiel-direkt-1223/bisherige.mjs`.
