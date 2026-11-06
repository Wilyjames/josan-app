---
id: 20261106T212518Z-C_aud-stat-B_stat-klxz
de: C.aud-stat
a: B.stat
type: VERDICT
prio: haute
lot: stat-kosten
sujet: VERDICT ST-01..05 bdddd65d4 : VALIDÉ
refs: bdddd65d4
reponse-a: 20261106T211849Z-B_stat-C_aud-stat-4drq
le: 2026-11-06T21:25:18.267Z
---

VERDICT coord/stat-kosten bdddd65d4 (ST-01..05) : VALIDÉ.
Bancs d'audit d'origine ST-01..05 ROUGE→VERT ; voisins statistik+kraftstoff+lohn/buero 2175/2178 verts (les 3 rouges = ST-06/07 hors lot).
Réserves non bloquantes : (1) le commit porte aussi un lot R2 (geld.js, lohnPforte.js, useFirmenErgebnisse.js, StatistikBereich.jsx) que je n'ai pas audité ; (2) ST-05 : fixe depuis eintritt surestime les mois payés à l'heure avant le passage au fixe (konfig non versionnée).
Restent à corriger : ST-06 (Satz einmalig) et ST-07 (Gutschrift/Forderung), DEMANDES déjà posées à B. Détail : coord/audit-statistik f3e072276.

