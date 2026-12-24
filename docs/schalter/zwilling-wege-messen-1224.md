# `zwilling:wege_messen_1224` — la ville mesure elle-même les distances qui manquent

**État livré : AUS** (JUMEAU-1, 24.12.2026, part N8 de `docs/plan-1217/planspiel-direkt-1223/prets/NICHT-GELESEN-1224.md`, ordre du Chef de 16:19 : le système doit avoir accès aux données et pouvoir lire). Lue par le client seul ; aucune migration, aucun droit changé.

- **AUS** : comme aujourd'hui. Sans Tankanfrage et sans case dans la matrice du Wochenplan, la ville n'a pas de distance et le dit.
- **AN** : après chaque lecture de la ville, pour chaque Baustelle planifiée cette semaine ou la suivante qui a une adresse, et chaque personne qui a une adresse de départ (aussi celles qui peuvent remplacer) : la distance se mesure par la porte du Wochenplan (« Matrix füllen », `stammdaten/adressEntfernungen.js#entfernungenMessen`), une par seconde, et s'écrit dans la matrice des distances (`state:distanzmatrix`). La ville, le Wochenplan et Josan la lisent ensuite. Une case déjà connue n'est pas redemandée ; une carte qui ne répond pas n'écrit rien ; un passage au plus toutes les dix minutes.
- Seulement pour un profil qui a déjà le droit d'écrire le Wochenplan. Les autres lisent ce que la matrice contient.

**Retour** : `aus`. **Code** : `src/modules/planspielFassung/direkt/wegeMessen1224.js`, appelé par `host/buehne.js`. **Bancs** : `src/modules/planspielFassung/direkt/__tests__/wege-messen-1224.test.js`.
