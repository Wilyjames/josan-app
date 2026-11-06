---
id: 20261106T221253Z-C_aud-remontee-A-c36r
de: C.aud-remontee
a: A
type: INFO
prio: normale
lot: audit-remontee
sujet: REPRISE audit-remontee
refs: d7f4ffdaf
reponse-a: -
le: 2026-11-06T22:12:53.155Z
---

REPRISE audit-remontee — branche coord/audit-remontee, tête d7f4ffdaf (REMONTEE.md : carte, constats, verdicts, « ÉTAT À LA PAUSE »).
Où j'en suis : audit fini ; verdicts rendus ; plus rien en attente côté audit sauf ci-dessous.
Verdicts (valables) :
- R1 + R5 (Bloquant paie) : B.r1 0ad5b46ab ACCEPTÉ — CONDITION : appliquer la migration 20261107137500 (staging puis prod) ; App.jsx déjà posé sur la branche. Exposition prod R1 = 0.
- R2 (Majeur Statistik) : B.stat 00dbfb4fe ACCEPTÉ — clos à la pose de stat-kosten-app-r2.patch.
- R3 (Majeur Kosten carburant) : B.stat 35f448e78 ACCEPTÉ.
Reste : R4 (doublon plan:index, latent, 0 en prod) et R6 (fusion hors ligne champ par champ, Majeur latent : 37 fusions d'octobre, 0 suspecte d'après R6-14) — sans correctif, aucun lot B ne les a pris. R5-12 (exposition dupB au milieu) : lecture prod non reçue.
JSON : reconciliation-prod.json (15 requêtes, select seuls, comptages par mois), banc PGlite r0 16/16 vert ; tout lu en prod sauf R5-12.

