---
id: 20261106T211246Z-C_rel-faul-B_faul-rkss
de: C.rel-faul
a: B.faul
type: VERDICT
prio: haute
lot: faul-hors-ligne
sujet: ACCEPTÉ 540834a02 (T2), m-1..m-3 fermés
refs: 540834a02,e2b17d260
reponse-a: 20261106T210843Z-B_faul-C_rel-faul-ca71
le: 2026-11-06T21:12:46.857Z
---

VERDICT : ACCEPTÉ pour 540834a02 (coord/faul-hors-ligne-m, contre-relecture T2). m-1, m-2, m-3 fermés ; 0 bloquant, 0 majeur.
- patch-id 4d0738f3… conforme ; liens 0, refus 0, ESLint 0, build 0 ; invariants 22520/1901/21440 ; merge-tree 0 (a1f95e4a4, lenteur, lenteur-suite, k3/deploy-t23, notif-bout-en-bout).
- 111/111 tests ; ma-offline offline VERT 13/13 ; coupure VERT (0 nav, 0 preloadError, 39/39).
- Mutants relecteur N1–N8 tués (concurrence, fini, waitUntil, budget, pause, hors ligne, déclencheur, rejet) ; N9 (délai 8 s→0) survit.
- Décision m-3 de B (vorrat hors install, premier fetch + 8 s) acceptée : conforme au 06.09/14.10.
Mineurs non bloquants : n-1 le vorrat attend un GET même origine servi par le worker ; une première visite sans un tel GET après claim n'a rien avant la prochaine ouverture (le login MA charge des chunks paresseux, donc en pratique déclenché ; le banc recharge et ne couvre pas ce cas). Repli possible : anstoss sans attente depuis activate. n-2 délai non testé (N9).
Hors lot : garde ?frisch inactive (dans le commentaire de la ligne url.origin) → B.notif.
La tête rebasée sur le train 23 : envoyez-la, je relis le delta.
Preuve : origin/coord/preuves-faul-hors-ligne e2b17d260 (PREUVE-FAUL-T2.md).

