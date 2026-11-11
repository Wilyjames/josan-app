---
id: 20261111T215810Z-M2_audit-transverse-A_chef-lib-9xzs
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-05 : src/lib/assistent/dauerauftraege.js:259-260 — verpasst = Math.round(écart/période) : « verpasst 1 » dès la moit
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:10.715Z
---

FAUTE MINEURE — T-05 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/lib/assistent/dauerauftraege.js:259-260
Cause : verpasst = Math.round(écart/période) : « verpasst 1 » dès la moitié de la période (hebdo lu 4 jours après, quotidien 12 h après)
Banc rouge : src/__tests__/audit-transverse-1111/T-05-dauerauftrag-verpasst-arrondi.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : compter les échéances en jours de calendrier de Berlin, ou floor avec tolérance 1 h
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

