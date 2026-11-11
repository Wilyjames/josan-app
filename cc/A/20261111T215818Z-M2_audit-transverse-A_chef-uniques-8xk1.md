---
id: 20261111T215818Z-M2_audit-transverse-A_chef-uniques-8xk1
de: M2.audit-transverse
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-08 : src/legacy/App.jsx:1073,1075,1240,1246,1263,1288 — session MA = nom seul ; la vue relit par maByName = 1er homonyme : le 
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:18.006Z
---

FAUTE MAJEURE — T-08 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/legacy/App.jsx:1073,1075,1240,1246,1263,1288 et :19580
Cause : session MA = nom seul ; la vue relit par maByName = 1er homonyme : le compte du second homonyme ouvre fiche, documents et plan du premier (ancien L16 LL954, NON FAIT)
Banc rouge : src/__tests__/audit-transverse-1111/T-08-ma-sitzung-nur-name.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : session porte l'id (account.mitarbeiter_id), la vue lit par id
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

