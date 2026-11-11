---
id: 20261111T215820Z-M2_audit-transverse-M1_ba-10-g9zp
de: M2.audit-transverse
a: M1.ba-10
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-09 : src/components/SitzungsWache.jsx:128-133 — le battement ne relit jamais le tampon partagé josan_sitzung_letzte ;
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:20.385Z
---

FAUTE MAJEURE — T-09 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/components/SitzungsWache.jsx:128-133
Cause : le battement ne relit jamais le tampon partagé josan_sitzung_letzte ; onglet inactif déconnecte à 25 min et signOut local ferme l'onglet actif du même compte
Banc rouge : src/__tests__/audit-transverse-1111/T-09-sitzungswache-zwei-tabs.rouge.test.jsx sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : avant abmelden, relire stempelLesen et reprendre s'il est vif
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

