# `vernetzung:angaben_1225` : une suite à qui il manque une donnée ne laisse plus d'ordre vide

**Clé** : `read_from["vernetzung:angaben_1225"] = "an"`. Livrée AUS. Avec `vernetzung:ereignis_1217`. Aucune migration.

**AN** : à la fin d'un Ablauf, ses suites partent comme avant. Dix-huit suites ont besoin d'une donnée que l'Ablauf précédent ne connaît pas (un montant, une question, une date). S'il en manque une, aucun ordre n'est créé, et la réponse dit laquelle. Si tout est là, la suite part. La liste, avec qui connaît la donnée : `src/lib/vernetzung/angaben1225.js`.

**AUS** : comme avant : un ordre vide, qui finit en « nicht gelungen ».
**Ce qui ne change pas** : les niveaux, les plafonds, la paie, Lexoffice (jamais seul).
**Rückweg** : clé sur « aus ».
**Bancs** : `src/lib/vernetzung/__tests__/ln-anfordern-1225.test.js`, `allein-1225.test.js` (liste `docs/ablaeufe-1217/ALLEIN-1225.md`).
