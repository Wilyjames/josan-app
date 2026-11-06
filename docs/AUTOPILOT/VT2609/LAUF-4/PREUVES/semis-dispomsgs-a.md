# Preuve A.rel-droits — semis state:dispomsgs|nachrichten, 20261107100100 (coord/srv-app-state-declencheurs 63f55860f)

- SQL : un INSERT matrice (state:dispomsgs, nachrichten) et le standard « nachrichten » pour 15 profils, avec on conflict do nothing.
  Aucune fonction, aucun déclencheur, aucune policy. La liste est celle de DISPO_ALLOW (roles.js:568 ALLE_PROFILE) :
  15 profils Dispo ; mitarbeiter n'y est pas.
- Sur la tête 63f55860f : josan-v2-001 + schreibmatrix-dispomsgs-pglite EXIT=0, 16/16.
- Sans 20261107100100 (fichier retiré, le reste de la tête inchangé) : josan-v2-001 ⑥ ROUGE, EXIT=1. Le banc mord.
- Arbre droits-fuites ce17d6730 + d772bf88e (140300) + cherry-pick 63f55860f (sans conflit) :
  src/__tests__/droits-fuites (11 fichiers) + w4/rollen-16 = 12 fichiers verts, 224 tests.
  Les 4 rouges du même passage (schreibmatrix-dispomsgs ×3, josan-v2-001 ⑥) viennent du code : cet arbre n'a pas le
  nachrichtenRepository du train 23 (torWache("nachrichten") : 0 occurrence), donc le code ne dérive pas la paire.
  Condition d'ordre : poser 100100 seulement avec le code du train 23 (train 24, comme prévu).
- Commute avec 150400 ④bis (même contenu, on conflict do nothing).
