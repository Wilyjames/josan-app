---
id: 20261111T215825Z-M2_audit-transverse-M1_ba-10-wz6t
de: M2.audit-transverse
a: M1.ba-10
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-11 : src/components/FaulerBildschirm.jsx:150 — message JS brut anglais affiché (String(fehler.message)) ; fehlerKlar
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:25.542Z
---

FAUTE MINEURE — T-11 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/components/FaulerBildschirm.jsx:150
Cause : message JS brut anglais affiché (String(fehler.message)) ; fehlerKlartext existe (AUDIT-BUSINESS 37 #5)
Banc rouge : src/__tests__/audit-transverse-1111/T-11-faulerbildschirm-message-brut.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : fehlerKlartext(fehler), original en console
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

