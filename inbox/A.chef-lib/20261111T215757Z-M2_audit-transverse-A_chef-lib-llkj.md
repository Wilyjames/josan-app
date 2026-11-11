---
id: 20261111T215757Z-M2_audit-transverse-A_chef-lib-llkj
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-01 : src/lib/navigation/adresse.js:47-51 — kwSegment : isoJahr privé lit l'année en heure locale ; à l'ouest d
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:57:57.743Z
---

FAUTE MINEURE — T-01 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/lib/navigation/adresse.js:47-51
Cause : kwSegment : isoJahr privé lit l'année en heure locale ; à l'ouest de UTC le lundi 29.12.2025 donne « kw1-2025 » au lieu de « kw1-2026 » (ancien RAPPORT-L04 A ROUTER n°15)
Banc rouge : src/__tests__/audit-transverse-1111/T-01-kwsegment-jahr-ortszeit.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : lire l'année ISO sur le calendrier de Berlin, comme isoWeek
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

