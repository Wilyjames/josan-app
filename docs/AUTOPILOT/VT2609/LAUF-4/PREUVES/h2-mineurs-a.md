# Preuve A.rel-droits — h2-mineurs-reprise bb938cdec (base de13abd00, patch-id aeabe709)

- Les 7 bancs du lot (h2ter-file-comptes, konf2-S10, ext33-s03, n339, r34-koepfe-client, sim5-t6s, w2-p05-p09) sur la tête : EXIT=0, 82/82.
- Mutant : storage.js remis au texte de de13abd00 → h2ter-file-comptes « ② bis » ROUGE (1/19), EXIT=1. Le banc mord.
- storage.js:1114 : la MÊME saisie déjà signée A garde sa signature quand la session tombe. C'est plus strict qu'avant :
  une entrée signée est refusée sous un autre compte (storage.js:360, 1497, 3279). Aucun élargissement.
- Harnais : aucune assertion retirée. Les 6 lignes supprimées sont des stubs kontoId()→null et l'inventaire n339 (8 → 9,
  teilFusion déclaré, avec 3 épingles neuves). Ce n'est pas une borne de banc.
- Aucun objet SQL/RLS : la règle droits-fuites ne s'applique pas.
Mineurs (non bloquants) : eslint storage.js:437, hérité ; le risque « saisie avant la lecture de la session au démarrage » n'est pas mesuré : à mettre au plan H2-ter.
