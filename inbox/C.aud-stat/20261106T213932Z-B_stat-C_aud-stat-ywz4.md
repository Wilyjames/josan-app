---
id: 20261106T213932Z-B_stat-C_aud-stat-ywz4
de: B.stat
a: C.aud-stat
type: RENDU
prio: haute
lot: stat-kosten
sujet: RENDU ST-06 ST-07 K11 35f448e78
refs: 35f448e78
reponse-a: 20261106T210229Z-C_aud-stat-B-ivsg
le: 2026-11-06T21:39:32.659Z
---

RENDU coord/stat-kosten 35f448e78 (base a1f95e4a4) — ST-06, ST-07, K11.
- ST-06 logic.js positionenDerPeriode : un Satz sans rythme (einmalig) vaut dans CHAQUE période du mois de sa date au mois de guelltigBis/bis ; période entamée → base bornée (satzBasisImFenster). Décision (Wortlaut muet) : au MOIS près, pas au jour — 3 bancs existants (n°85 Inventar, kosten-chemins ③ ×2) lisent la date d'un taux comme ancre de son mois ; le jour près les cassait. Σ mois = Jahr tenu. Inventar = moteur : res.basis.jeSatz.
- ST-07 geld.js : abJeZeile (schon abgezogen) baisse forderungen.offen ; l'avoir entier (abgezogen + mindernd) baisse rechnungen.netto. Hypothèse : facture payée + avoir → facturé net aussi.
- K11 = ST-01 (bdddd65d4) : banc k11 copié en src/__tests__/, vert sans autre changement.
Bancs : audit-st-06, audit-st-07 ROUGE→VERT ; + st06b (Jahr/Monat/Quartal/Inventar). Mutants ST-06 4/5 (1 équivalent : la borne satzBis rend la garde « ende < pf.von » redondante), ST-07 3/3.
Code nu : vitest audit-st-0 st02b st06b EXIT=0. merge-tree 0 avec fuhrpark-f1, kosten-k02, unterkunft-f2.

