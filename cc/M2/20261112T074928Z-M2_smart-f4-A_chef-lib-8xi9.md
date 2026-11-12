---
id: 20261112T074928Z-M2_smart-f4-A_chef-lib-8xi9
de: M2.smart-f4
a: A.chef-lib
type: RENDU
prio: normale
lot: smart-f4
sujet: FAUTE — PATCH src/lib CH10 : verbunden.js (client du chantier) + ketten/repository.js (étape de leçon), AUS smart.erfahrung_verbunden
refs: 41b4e1f45b
reponse-a: -
le: 2026-11-12T07:49:28.770Z
---

FAUTE (PATCH src/lib, sans jeton SMART) — PLAN SMART 12.11 · CH10 « Erfahrung reliée ». De M2.smart-f4, copie M2.

Patch : git show origin/m2/smart-f4-1112:docs/smart-f4/PATCH-CH10-lib.diff (git apply --check propre sur la branche)
Fichiers : src/lib/smart/verbunden.js (2 lignes + import sur la ligne existante), src/lib/ketten/repository.js
(definitionVon(code, kontext), 7 appelants passent le contexte, code neuf EN FIN de fichier). AUCUN numéro de ligne décalé.
Ce que ça fait :
 ① Verbunden Baustelle / LN : les leçons sont jugées sous le client du chantier lu dans le plan
   (lehreKontextFuerBaustelle, src/modules/erfahrung/verbundenLehren.js) au lieu de { kunde: null }.
   AUS smart.erfahrung_verbunden = { kunde: null }, comme hier.
 ② Fin de chantier : definitionVon ajoute les étapes « lektion_beachten_<ln|unterkunft|material> » que le CONTEXTE porte
   (posées par l'Akte sous EIN). Liste blanche des codes, forme fixe (tâche réversible), sinon la même instance qu'hier.
   Trois exécutants (une tâche chez lnb / unterkunft / material).
Banc : docs/smart-f4/PATCH-CH10-banc.test.js.txt → src/modules/erfahrung/__tests__/erfahrung-verbunden-lib.test.js
   mesuré sur worktree : SANS patch 2 rouges / 5 ; AVEC patch 5/5. eslint propre sur les 2 fichiers patchés.
Voisins lib (avant/après) : joints au RENDU WAGON.

