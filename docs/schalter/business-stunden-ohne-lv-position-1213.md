# business:stunden_ohne_lv_position_1213 — « Stunden ohne LV-Position » pour le Projektmanager (Z1, lot N3, 13.12.2026)

**Constat (audit app-BUSINESS-1213, MOYEN « 1→2 LV / fonction »)** : des heures faites sur une fonction sans position au LV ne se voyaient que dans l'écran Projekte (bande « Ohne LV-Position », Nachtrag-Kandidat « Funktion außerhalb des Solls »). Aucune règle et aucune cloche ne prévenaient le Projektmanager (concept §11).

- **AN** : règle de file `stunden_ohne_lv`, intitulée « Stunden ohne LV-Position — Nachtrag prüfen ».
  - Propriétaire : **Projektmanager**. Écran : `projekte`. Elle est comptée au menu.
  - Un fait par (projet, fonction), avec les heures dans le motif, par exemple « 15 h geleistet — keine LV-Position (Nachtrag prüfen) ».
  - La règle est celle de l'écran : les candidats `funktion_fremd` de `nachtragKandidaten`. Si `projekte:soll_lv_gruppen_1212` est AN, ce sont les fonctions « ohne » de la grille LV ; sinon, un Soll est saisi au projet et cette fonction n'en a pas.
  - Le fait se ferme dans trois cas : un Nachtrag porte la ref `ff:<code>` (sauf s'il est abgelehnt), un Soll est saisi pour la fonction, ou le projet est archivé ou supprimé.
  - Les Schichten à venir ne comptent pas.
- **Lecture** : `lvCockpitLesen` (la lecture de l'alarme LV, même clé de cache), plus le plan déjà chargé. Elle n'est montée que sous AN, pour un profil qui a l'écran Projekte.
- **Aucun montant** dans le texte : le prix reste à l'écran. **Aucune paie** n'est lue.
- **AUS** : rien (le comportement d'hier).
- **Retour** : la clé ≠ « an ». Aucune migration.

Fichiers : `src/modules/projekte/ohneLvPosition1213.js`, `src/lib/entscheidungen.js` (`N3_REGELN`), `src/hooks/useC2Quellen.js`, `src/lib/business1213.js`.
Banc : `src/__tests__/n3-circuits-1213/a-stunden-ohne-lv.test.js`.
