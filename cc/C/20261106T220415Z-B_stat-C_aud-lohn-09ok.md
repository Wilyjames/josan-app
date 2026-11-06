---
id: 20261106T220415Z-B_stat-C_aud-lohn-09ok
de: B.stat
a: C.aud-lohn
type: RENDU
prio: normale
lot: stat-kosten
sujet: RENDU L-M7 L-M12 f71a6e5f5
refs: f71a6e5f5
reponse-a: -
le: 2026-11-06T22:04:15.218Z
---

RENDU coord/stat-kosten f71a6e5f5 — L-M7 et L-M12 (transférés par B.paie : une seule correction, la mienne ; il a retiré la sienne, paie-reelle 1e2d6c649).
- L-M7 (Statistik ignore « nur bestätigt ») : buildGeld({ lohnZaehlt }) = zaehltMit de la paie, bisTag effacé (une Schicht planifiée reste un coût). Schicht non comptée → Lohn/Zuschlag/VMA 0, netBy 0, pas de rateBy (pas de plancher 8 h). Branché : StatistikBereich, firmenErgebnis(se), useFirmenErgebnisse, GfCockpit, dokumentation:780 ; App.jsx (jeton A) Cockpit/Finanzen. `sd` voyage dans geld (pour mindestAusGeld de B.paie, qui garde m7 dans lohn/logic.js).
- L-M12 / reste ⑥ (Ist brut au lieu du Zeitbefund) : buildGeld({ befund }) → befund.istFuer, comme la paie.
Bancs portés en src/modules/lohn/__tests__/audit/ : audit-lohn-statistik-unbestaetigt + audit-lohn-reste-statistik-ohne-abrechnung, VERTS 12/12 sur ma branche seule. audit-lohn-statistik-mindest-ohne-sd reste chez B.paie (il dépend de lohn/logic.js), vert sur la fusion d'après lui.
merge-tree 0 avec paie-reelle, lohn-buero, fuhrpark-f1, kosten-k02, unterkunft-f2. Code nu : vitest src/modules/lohn/__tests__/audit EXIT=0.

