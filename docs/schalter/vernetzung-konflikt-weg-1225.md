# `vernetzung:konflikt_weg_1225` : un Planungsfall dont le conflit a disparu se ferme

**Clé** : `read_from["vernetzung:konflikt_weg_1225"] = "an"`. Livrée AUS. Avec `vernetzung:wirkung_plan_1217` et `vernetzung:ausfuehrer_1217`. Avant de l'allumer : migrations `20261224018000` puis `20261224018100`.

**AN** : un cas « absente, mais prévue au plan » restait ouvert même quand quelqu'un d'autre avait pris la Schicht. Le Zwilling relit le plan : si cette personne n'est plus dans aucune Schicht comptée ce jour-là, il prépare « Planungsfall erledigen ». Niveau 4 : 24 h pour dire Einspruch, puis le cas est fermé ; niveau 3 : une question ; niveau 2 : une proposition ; niveau 1 : rien. Aucun niveau n'est changé.
- Relu juste avant d'écrire : la personne est de nouveau prévue, le cas reste ouvert.
- Encore prévue ailleurs ce jour-là, ou semaine non lue : rien.
- Aucun nom et aucune raison d'absence dans l'ordre. Le plan n'est jamais modifié.

**AUS** : aucun déclencheur, comme avant.
**Rückweg** : clé sur « aus » ; « Rückgängig » rouvre le cas ; inverses de `018100` puis `018000`.
**Bancs** : `src/lib/vernetzung/__tests__/konflikt-weg-1225.test.js`, `src/__tests__/smart-srv/fund-neu-lesen-1225-pglite.test.js`.
