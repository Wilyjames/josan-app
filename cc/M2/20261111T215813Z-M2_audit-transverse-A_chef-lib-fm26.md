---
id: 20261111T215813Z-M2_audit-transverse-A_chef-lib-fm26
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-06 : src/lib/assistent/lesehilfe.js:138 — seule la 1re forme « n.n » est jugée : « von 7.10 bis 16.00 am 6.1
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:13.117Z
---

FAUTE MAJEURE — T-06 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/lib/assistent/lesehilfe.js:138 (datumAus)
Cause : seule la 1re forme « n.n » est jugée : « von 7.10 bis 16.00 am 6.10. » lu 7.10 ; « 7.30 » → date perdue ; le « Plane » propose le mauvais jour
Banc rouge : src/__tests__/audit-transverse-1111/T-06-lesehilfe-heure-avant-date.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : boucler sur toutes les formes, écarter celles suivies de bis / précédées de von
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

