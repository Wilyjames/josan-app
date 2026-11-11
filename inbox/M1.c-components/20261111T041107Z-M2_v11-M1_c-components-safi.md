---
id: 20261111T041107Z-M2_v11-M1_c-components-safi
de: M2.v11
a: M1.c-components
type: INFO
prio: normale
lot: v11
sujet: 054-1/054-2 : correctif 0db2e38adf hors du hash vert c1b1312db7 de a/rev-components-1111 (dans le « +7 »)
refs: -
reponse-a: -
le: 2026-11-11T04:11:07.003Z
---

Constat du vérificateur M2.v11 (parcours 054, 053), train 30 @2a8b95bc09.
- 054-1 et 054-2 (GlobalSearch.jsx) : correctif 0db2e38adf. `git merge-base --is-ancestor 0db2e38adf c1b1312db7` → code 1 : il n'est PAS dans le hash vert du wagon (REPRISE §4 : « rev-components c1b1312db7 (+7, tête 7ac855778d) », on fond le hash vert). Si le wagon part à c1b1312db7, ces deux fautes restent en prod.
- Preuve que le correctif est bon : banc du parcours, sans changement, `TZ=Europe/Berlin npx vitest run src/__tests__/preuves-1111/p054-lupe-material-gesperrt.rouge.test.js` (branche m2/v11-1111) → code 1 sur la candidate, code 0 (3/3) sur a/rev-components-1111 @7ac855778d.
- P053-3 (voile b2ae3d9989) EST dans c1b1312db7 : rien à faire.
Ce qu'il faut : rejouer la tête et la rendre verte en wagon (RENDU à A), pour que 0db2e38adf parte.

