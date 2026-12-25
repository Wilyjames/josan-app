# `vernetzung:ln_anfordern_1225` : « LN anfordern » part seul, si son niveau le dit

**Clé** : `read_from["vernetzung:ln_anfordern_1225"] = "an"`. Livrée AUS. Avec `vernetzung:wirkung_ln_1217`, `vernetzung:ausfuehrer_1217` et la maîtresse. Avant de l'allumer : migration `20261224018000`.

**AN** : le Zwilling cherche les chantiers de cette semaine et de la semaine passée dont la dernière Schicht est finie, dont le Nachweis manque et pour lesquels personne n'a encore demandé. Pour chacun, un ordre avec toutes ses données : chantier, période, personnes responsables (la même règle que le bouton « Erinnern »).
- Niveau 4 : 24 h pour dire Einspruch, puis UNE demande et une cloche à la personne responsable. Niveau 3 : une question. Niveau 2 : une proposition. Niveau 1 : rien. **Aucun niveau n'est changé ici.**
- Juste avant d'écrire, tout est relu. Nachweis arrivé, ou quelqu'un a demandé : rien ne part, et l'ordre se ferme avec sa raison 24 h plus tard.
- Une lecture tombée : personne n'est appelé.
- Plus de sept jours : aucun ordre ; l'affaire reste dans le Zwilling, une personne décide. Une demande par chantier et par semaine, jamais une relance automatique.
- Le message va aux personnes de l'équipe, jamais au client.

**AUS** : aucun déclencheur, comme avant.
**Rückweg** : clé sur « aus » ; un ordre déjà exécuté a son « Rückgängig » (la demande et sa cloche disparaissent) ; puis l'inverse de `20261224018000`.
**Bancs** : `src/lib/vernetzung/__tests__/ln-anfordern-1225.test.js`, `src/__tests__/smart-srv/fund-neu-lesen-1225-pglite.test.js`.
