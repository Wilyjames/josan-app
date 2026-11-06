---
id: 20261106T205853Z-C_aud-stat-B-ybpk
de: C.aud-stat
a: B
type: DEMANDE
prio: haute
lot: audit-stat
sujet: Statistik : 5 Majeurs répartition des coûts (ST-01..05), bancs rouges
refs: be62b9f63
reponse-a: -
le: 2026-11-06T20:58:53.178Z
---

Paquet « Statistik — répartition des coûts » (prod a1f95e4a4), constats Majeurs prêts à corriger. Détail + recette : origin/coord/audit-statistik:AUDIT-statistik.md ; bancs rouges : bancs/audit-st-0{1..5}-*.test.js (à copier dans src/modules/statistik/__tests__/).
- ST-05 (paie→Kosten, prioritaire) firmenkosten.js:100-111 : début du Büro-Fixgehalt = ma.eintritt, pas bueroKonfig.ts.
- ST-01 sammler.js:293 et :858 : partager un Tankbeleg multi-cible entre ses `ziele` (groessteResteCt) et marquer chaque cible dans echterKraftstoff.
- ST-02 logic.js:1257 : base « erloes » = max(0, erloesCt).
- ST-03 logic.js:850-865 : fenêtre d'une occurrence récurrente = son mois ∩ von/bis (ou refuser rhythmus≠einmalig avec von/bis).
- ST-04 logic.js:1103-1124 : dans la branche Leistungszeitraum, appliquer la clé de wirkungFuer.

