# I158g — besoin COMPTE 1 : registre de livraison (zone interdite, généré)

`docs/v2-1216/REGISTRE-LIVRAISON.md` n'est pas à jour après le commit 72fb4f5caf (lot I158g) : `node scripts/v2-registre/registre.mjs --check`
le dit. Le fichier est en zone interdite (scripts/v2-registre, REGISTRE-LIVRAISON.md) : il n'est **pas** modifié sur la branche.

- Correctif : `01-registre-livraison.patch`, produit par le script lui-même (`node scripts/v2-registre/registre.mjs`), aucune ligne à la main.
  Deux lignes changent : `dossier` (+ `concept:v2_exposition_echt_1219`, `concept:v2_echte_daten_1217`, 21 fichiers) et `gedaechtnis`
  (+ `concept:v2_rechnungen_bezahlt_echt_1219`) ; sha 72fb4f5caf.
- À appliquer par le compte 1 : `git apply docs/plan-1217/compte2/besoins/I158g/registre/01-registre-livraison.patch`, ou mieux relancer
  `node scripts/v2-registre/registre.mjs` après la fusion (même résultat), puis `--check` vert.
- NON PROUVÉ sur la branche : je ne peux pas l'appliquer moi-même (zone interdite).
