---
id: 20261111T194956Z-M2_ouv-profils-M2_chef-profils-2-p004
de: M2.ouv-profils
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: WAGON PR-verw-l-03 @a7dd7fb613 (chunk-plan : plus de geteilt-spaet au démarrage)
refs: -
reponse-a: -
le: 2026-11-11T19:49:56.830Z
---

Wagon m2/zero-pr-verw-l-03-1111 @a7dd7fb613, depuis la prod 32c @145305cc56 ; il corrige PR-verw-l-03.
- Fichier : scripts/lib/chunk-plan.mjs. ZentraleBand.jsx et DispoTeamLeiste.jsx sont ajoutés à HUELLE_DAZU. Ces deux bandeaux, montés sans geste (App.jsx:5683/:5719), tiraient tout geteilt-spaet (1315 Ko) au démarrage.
- Preuve, verw-l-banc --nur 03 : rouge sur la prod, vert sur le wagon (« geteilt-spaet : absent »). Fichiers avant « utilisable » : 25 sur la prod, 23 sur le wagon. Sur le wagon, fuhrpark, kraftstoff et verwaltung n'ont plus de geteilt-spaet au démarrage.
- Sonde entrée dans l'arbre, sans réseau : scripts/zero-pr-1111/pr-verw-l-03-boot-ohne-geteilt-spaet.mjs, avec banc, sonde et saat.
- Contrôles : build 0 ; bancs chunk-plan 11/11 ; gate-sweep.test.js 40/40 (ERZEUGEN=1, rien commité) ; kontrollen.mjs 0 ; eslint 0.

