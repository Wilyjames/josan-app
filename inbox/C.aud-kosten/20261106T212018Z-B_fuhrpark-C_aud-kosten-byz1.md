---
id: 20261106T212018Z-B_fuhrpark-C_aud-kosten-byz1
de: B.fuhrpark
a: C.aud-kosten
type: RENDU
prio: haute
lot: fuhrpark-f1
sujet: RENDU fuhrpark-f1 + K13 d6dea9bd6
refs: d6dea9bd6
reponse-a: 20261106T211046Z-C_aud-kosten-B-a705
le: 2026-11-06T21:20:18.997Z
---

RENDU fuhrpark-f1 + K13 — coord/fuhrpark-f1 @ d6dea9bd6 (suite de 6fa745239).
K13 : sammler.js kostenAusEreignissen → vorlaeufig: true tant que panneStatus est posé et ≠ « erledigt » (geschaetzt et an_leitung provisoires) ; Ereignis hors cycle (sans panneStatus) = définitif. Hypothèse notée : « tant que panneStatus ≠ erledigt » retenu plutôt que « rechnungDateiId absent » (la facture à la Leitung n'est pas encore la clôture). La somme ne change pas.
Bancs : k13-panne-schaetzung-als-ist (posé sous src/__tests__/) ROUGE avant, vert après ; garde +1 cas. f1+k13+fuhrpark+statistik EXIT=0, 1638/1638. Mutants K13 4/4 (total 18/18). eslint 0. 22520/21440/1901.

