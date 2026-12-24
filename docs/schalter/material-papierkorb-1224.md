# material:papierkorb_1224 — ce qu'on supprime au Material est dans la corbeille et revient (JUMEAU-3, 24.12.2026)

**Clé** : `read_from["material:papierkorb_1224"] = "an"`.
**Migration à poser AVANT d'allumer** : `20261224013200_material_papierkorb_sicht_1224.sql` (inverse : `supabase/rollback/…_inverse.sql`).
Modules : `src/modules/material/papierkorb1224.js` (la porte), `components/Papierkorb1224.jsx` (la liste), des lignes changées en place dans `repository.js`, `hooks.js`, `MaterialVerfolgung.jsx`, `App.jsx`, `wirkung/resReprise.js`.

**Empfehlung: an.**

**Retour / Rückweg** : « aus » ou absente → plus rien n'est rangé, la porte refuse, la liste ne se montre pas, les anciennes phrases reviennent. Ce qui est dans la corbeille y reste et réapparaît si on rallume.

## Le défaut

Deux suppressions étaient sans retour : un article du Lager-Inventar (avec tous ses mouvements et ses Rückgaben) et « Material-Dashboard zurücksetzen » (tous les mouvements, Rückgaben, Verbräuche et décisions).

## Ce qui change, clé allumée

- La même écriture retire et range dans `state:material.papierkorb` : quand, par qui, pourquoi.
- Sous l'inventaire : « Papierkorb — gelöschte Artikel ». Sous « Material-Dashboard zurücksetzen » : « Papierkorb — zurückgesetzte Bewegungen ». Vide, rien ne se montre.
- L'article revient avec ses mouvements et ses Rückgaben ; un article des Stammdaten n'est plus barré.
- Le journal revient en entier, le Bestand reprend ce que la remise à zéro avait retiré ; ce qui a été noté depuis reste.
- Refus dits en clair : article déjà revenu, article du journal encore dans la corbeille, mois clos, pas de droit d'écriture, pas de motif.
- Zwilling : ces deux pas ont leur « Rückgängig » ; leur plafond passe de 3 à 4. Le niveau RÉGLÉ ne change pas.

## Qui la voit

Le bureau lit déjà la ligne entière. La part du Mitarbeiter retire des champs nommés : la migration y ajoute la corbeille. Son écriture ne la vide pas.

## Essais

`src/modules/material/__tests__/papierkorb-1224.test.jsx`, `src/__tests__/jumeau3-papierkorb-1224/material-papierkorb-sicht-pglite.test.js`.
