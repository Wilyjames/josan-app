# `durchfuehrung:masse_ohne_abwesende_1223` — « Alle offenen als durchgeführt » laisse les absents ouverts

**État livré : AUS** (A2-TERRAIN, 23.12.2026). Lue par le client seul ; aucune migration, aucun droit changé, aucun calcul de paie changé.

- **AUS** : comme aujourd'hui, le oui en lot prend toutes les Schichten offenes. Depuis ce lot, la boîte NOMME avant le oui les personnes absentes d'après un Antrag accordé, et chaque ligne concernée le dit.
- **AN** : ces Schichten n'entrent plus dans le lot ; elles restent ouvertes et se constatent une par une.

**Pourquoi** : un malade reconnu était déclaré « durchgeführt » avec les autres, d'un seul appui. Règle d'absence : `abwesenheit/deckung.js`, la même que « Situation bestätigen ».
**Profils** : ceux qui constatent déjà. **Retour** : `aus`.
**Banc** : `src/modules/durchfuehrung/__tests__/a2-terrain-1223.test.jsx`.
