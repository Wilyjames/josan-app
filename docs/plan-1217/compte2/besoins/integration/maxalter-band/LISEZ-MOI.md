# maxalter-band-1219 — réépinglage sur la tête 5943522338 (I145, COMPTE 2 pour le compte 1)

Banc : `src/modules/v2/anschluss/__tests__/maxalter-band-1219.test.js`, test ④ « QuellenBand complète sa ligne existante
(aucune ligne ajoutée) ». Il est dans `v2/anschluss`, une zone en lecture seule pour le compte 2 : d'où ce patch, et pas de branche.

- Sur 5943522338 : ROUGE 3/4 en UTC et à Berlin (« expected 100 to be 84 »). QuellenBand.jsx a été réécrit par #137 et QUELLEN
  (dernier changement : #149 (3) 7836f988ac) ; il compte 100 lignes non vides.
- Le patch : 84 → 100, le compte exact de la tête. Le test du contenu (la regex de la ligne maxAlter, mA dans les dépendances)
  ne change pas. Aucune autre assertion n'est touchée : 1 ligne changée.
- Preuve, `--maxWorkers=1`, fichier seul : avec le patch, 4/4 en UTC et à Berlin.
- Contre-épreuve : patch posé + une ligne non vide ajoutée à QuellenBand.jsx → 1 rouge (3/4). La garde « aucune ligne ajoutée » tient.

Application : `git apply docs/plan-1217/compte2/besoins/integration/maxalter-band/01-tete-5943522338.patch`
