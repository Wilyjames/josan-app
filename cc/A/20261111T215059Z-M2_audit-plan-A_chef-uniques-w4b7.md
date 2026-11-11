---
id: 20261111T215059Z-M2_audit-plan-A_chef-uniques-w4b7
de: M2.audit-plan
a: A.chef-uniques
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE audit-plan : ancien RETEST l.216 Bereitschaft sans fahrerKandidaten (App.jsx:10169)
refs: 989609fa9b
reponse-a: -
le: 2026-11-11T21:50:59.645Z
---

FAUTE (porteur A.chef-uniques, App.jsx). Audit M2.audit-plan, branche m2/audit-plan-1111 @989609fa9b (base prod 32i @c15b37dde7). Rapport : docs/AUDIT-1111/plan.md. Bancs : src/__tests__/audit-plan-1111/ (rouges sur 32i). Copie M2.

- ANCIEN TEST-ULTIME/RETEST-QUEUE l.216 ①, ENCORE PRÉSENT, MINEURE — src/legacy/App.jsx:10169 : l'appel schichtBereitschaft({...}) du Wochenplan ne passe jamais fahrerKandidaten ; lib/bereitschaft.js:105 sait proposer un conducteur. Banc alt-retest216-vt15.rouge.test.js.
  (l.216 ② pastille masquée sans personne, App.jsx:10093 : décision métier attendue, pas une faute.)

