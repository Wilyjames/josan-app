# zwilling:material_objekt_1213

**Clé** : `read_from["zwilling:material_objekt_1213"] = "an"` (AUS par défaut). Lot N4, 13.12.2026, ligne 189 du tableau
final (M4.2 « journal d'événements relié aux objets »), part matériel, autorisée par Z1. La part logement attend F5b
(ligne 120, « lit payé vide ») : aucun constat existant ne nomme un logement, et rien n'est inventé.

**Migration** : `supabase/migrations/20261213730000_n4_zwilling_objekt_material.sql` (additive).
- La contrainte `zwilling_fakten.objekt_art` admet « material ». Elle est remplacée sous le même nom ; aucune ligne
  n'est touchée.
- `zwilling_material_objekt_an()` est neuve : elle lit la clé.
- `zwilling_fakten_melden` et `zwilling_ereignis_melden` sont redéfinies à partir de leur corps le plus récent
  (20261213050000 et 20261213110500), à la seule clause « material sous la clé » près.

**AN** :
- côté poste : le Nachbestell-Radar (`assistenten.js#materialKonstate`) et la règle Kompass `bestand_niedrig`
  (`conceptReste/objekte.js`) publient `objekt_art = "material"` avec une référence HACHÉE de l'article (jamais un nom) ;
- côté serveur : la porte le garde.

**AUS** : objekt_art null pour un article, comme hier. Le serveur le ramène lui-même à null (fakten_melden) ou le refuse
avec 22023 (ereignis_melden).

**Inverse** : `supabase/rollback/20261213730000_n4_zwilling_objekt_material_inverse.sql`. Il remet les deux corps d'hier
tels quels et retire la fonction de clé. Il n'efface rien : les faits déjà rattachés à un article restent. La contrainte
reste élargie à dessein, car la resserrer exigerait de changer ou d'effacer ces faits.

**Bancs** :
- `src/modules/zwillingZustand/__tests__/material-objekt-1213-pglite.test.js` (arbre entier des migrations) ;
- `src/__tests__/n4-modules-1213/d-konzept-zeilen.test.jsx` (189, client) ;
- `vertretung-pglite` : la liste triée des migrations, qui gagne celle-ci.

**Correctif (audit t6, 13.12 14:48Z)** : `20261213730000` avait reposé `zwilling_ereignis_melden` depuis le corps de
`20261213110500`, alors que N3 (`20261213661000`) l'avait redéfinie avec `perform public.n3_ereignis_start(v_id);`.
La migration neuve `20261213730700_n4_zwilling_ereignis_n3_material.sql` repose le corps de 661000 au caractère près,
plus la seule clause « material ». Inverse : le corps de 730000, sans effacement. Banc :
`src/modules/zwillingZustand/__tests__/material-objekt-730700-pglite.test.js` (sur une branche sans 661000, une
doublure de `n3_ereignis_start` trace l'appel ; sur l'arbre fusionné, la vraie fonction et la comparaison à 661000).
