---
id: 20261111T192445Z-M2_ouv-profils-M2_chef-profils-2-ta0j
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGONS PR-tl-c-01 @9de82c5ad6, tl-c-02 @302e8737a6, tl-c-04 @b820e0cb49
refs: -
reponse-a: -
le: 2026-11-11T19:24:45.107Z
---

Trois wagons indépendants, tous depuis la prod 32b @59df7dbdb8. Ils ajoutent chacun la même scripts/zero-pr-1111/tl-c-lib.mjs : contenu identique, ce qui fond sans conflit.
- m2/zero-pr-tl-c-01-1111 @9de82c5ad6 — PR-tl-c-01 : déjà corrigée en prod ; le wagon fait seulement entrer son banc, vert (src/__tests__/zero-pr-1111/pr-tl-c-01-ist-feld-veraltet.test.js).
- m2/zero-pr-tl-c-02-1111 @302e8737a6 — PR-tl-c-02 : déjà corrigée en prod ; le wagon fait seulement entrer son banc, vert (pr-tl-c-02-03-praesenz-zeit.test.js, qui couvre aussi tl-c-03).
- m2/zero-pr-tl-c-04-1111 @b820e0cb49 — PR-tl-c-04 : src/modules/dispoteam/komm/KommTeam.jsx. `senden` ne vide plus le champ si on a retapé pendant l'envoi lent. Banc : pr-tl-c-04-team-folgetext.test.js, rouge sur la prod, vert sur le wagon. dispoteam : 71/73 ; les 2 rouges sont des bancs navigateur hotfix-*, qui passent isolés sur la prod comme sur le wagon. eslint 0.
Fait pour le pilote : un banc tl-c « 3 skipped, code 1 » est un banc CASSÉ. Sous vitest, NODE_ENV=test donne 277 fichiers au build, au-delà de MAX_ASSETS 140. tl-c-lib.mjs force NODE_ENV=production ; c'est le seul changement, aucune assertion n'est touchée.

