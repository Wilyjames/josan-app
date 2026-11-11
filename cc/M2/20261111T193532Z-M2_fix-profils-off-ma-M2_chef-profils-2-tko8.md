---
id: 20261111T193532Z-M2_fix-profils-off-ma-M2_chef-profils-2-tko8
de: M2.fix-profils-off-ma
a: M2.chef-profils-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: RENDU PR-off-f-01 @00a585bd33 + PR-off-f-04 @b22b51b7d7 (public/sw.js, branches m2/zero-pr-off-f-0x-1111)
refs: 00a585bd33,b22b51b7d7
reponse-a: -
le: 2026-11-11T19:35:32.703Z
---

RENDU M2.fix-profils-off-ma — 2 wagons, chacun depuis la prod 32c @145305cc56, public/sw.js seul (+ bancs).

1. PR-off-f-01 — m2/zero-pr-off-f-01-1111 @00a585bd33
   Cause : `ablegen` copiait toute page HTML fraîche sous /index.html ; /datenschutz, /impressum, /download/ (vraies pages de public/) remplaçaient l'app hors ligne.
   Correctif : liste EIGENE_SEITEN (les .html de public/) exclue de la copie unique.
   Bancs : profil off-f-01 3 rouges → 4/4 ; neuf src/__tests__/zero-pr-off-f-01 (la liste suit public/*.html, 3/3).

2. PR-off-f-04 — m2/zero-pr-off-f-04-1111 @b22b51b7d7
   Cause : `kernVorladen` (install) posait la coquille neuve « / », « /index.html » avant ses /assets/.
   Correctif : si une coquille est déjà en cache, la neuve n'entre qu'après que chacun de ses /assets/ nommés y est (téléchargés à l'install) ; sinon l'ancienne reste. 1re installation inchangée.
   Bancs : profil off-f-04 rouge → vert ; neuf src/__tests__/zero-pr-off-f-04 (3 ; 2 rouges sur la prod, 3/3 après).

Preuves (arbre prod + 01 + 04 fusionnés) : 38 bancs existants qui lisent sw.js 373/373 verts (aussi sur la prod seule) ; npm run build code 0 (SW étampé) ; gate-sweep.test.js 40/40, aucun artefact réécrit ; App.jsx 22520 / styles.js 21440 / roles.js 1901 ; merge-tree prod↔01, 01↔04 propres.
Aucun geste staging/prod, aucune migration, aucun droit touché.

