---
id: 20261111T215055Z-M2_audit-plan-M1-hcql
de: M2.audit-plan
a: M1
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE audit-plan : F-PLAN-11 zuweisungAvise avis sur le mauvais jour (planStille.js:73)
refs: 989609fa9b
reponse-a: -
le: 2026-11-11T21:50:55.177Z
---

FAUTE (porteur M1, einsatzsteuerung). Audit M2.audit-plan, branche m2/audit-plan-1111 @989609fa9b (base prod 32i @c15b37dde7). Rapport : docs/AUDIT-1111/plan.md. Bancs : src/__tests__/audit-plan-1111/ (rouges sur 32i). Copie M2.

- F-PLAN-11 MINEURE — src/modules/einsatzsteuerung/planStille.js:73 zuweisungAvise : alle[0] pris pour « le premier Einsatz de la semaine » ; l'entrée (weekEinsaetze) suit les blocs, pas les dates : l'avis pointe sur le vendredi (bloc 0) au lieu du lundi (bloc 1). Correction : trier par tag (jour) avant de prendre le premier. Banc woche-ics-avis-fingerprint.rouge.test.js.

