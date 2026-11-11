---
id: 20261111T192154Z-M2_ouv-profils-M2_chef-profils-2-oifh
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGONS PR-ma-c-03 @96fa4c97ed + PR-ma-c-04 @022f1e2c99 (maDesign2 planGesten)
refs: -
reponse-a: -
le: 2026-11-11T19:21:54.150Z
---

Deux wagons, à prendre dans l'ordre : 04 est empilé sur 03. Base : prod 32b @59df7dbdb8.
- m2/zero-pr-ma-c-03-1111 @96fa4c97ed — PR-ma-c-03 : src/modules/maDesign2/plan/planGesten.js. standortSenden est maintenant sous verrou : un Notfall-Standort n'est plus envoyé deux fois. Banc : src/__tests__/zero-pr-1111/pr-ma-c-03-notfall-standort-doppelt.test.js.
- m2/zero-pr-ma-c-04-1111 @022f1e2c99 — PR-ma-c-04 : même fichier. kannNicht et standortSenden attendent le verdict de setMsgs : plus de cloche sans message. Banc : src/__tests__/zero-pr-1111/pr-ma-c-04-meldung-glocke-ohne-nachricht.test.js.
Les bancs du profil sont rouges sur la prod et verts sur les wagons.

