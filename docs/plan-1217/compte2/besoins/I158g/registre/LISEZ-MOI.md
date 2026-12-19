# I158g — besoin COMPTE 1 : registre de livraison (zone interdite, généré)

Après la branche reprise/c2-seul-r25-r44-echt-1219b, `node scripts/v2-registre/registre.mjs --check` dit que `docs/v2-1216/REGISTRE-LIVRAISON.md`
n'est pas à jour. Ce fichier est en zone interdite : il n'est **pas** modifié sur la branche.

- Correctif : `01-registre-livraison.patch`, produit par le script lui-même (aucune ligne écrite à la main), sur la tête 48a1eaef42 fusionnée.
  Une ligne change : `pilot` (dernier commit = a0ff053caf, le plan I158g). Les deux lecteurs I158g sont sous `ansicht/`, que ce registre
  ne suit pas.
- À faire par le compte 1 après la fusion : relancer `node scripts/v2-registre/registre.mjs` (même résultat que le patch), puis `--check` vert.
- NON PROUVÉ sur la branche : je ne peux pas l'appliquer moi-même (zone interdite).
