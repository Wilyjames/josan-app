---
id: 20261111T215827Z-M2_audit-transverse-A_chef-lib-kul0
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-12 : src/lib/assistent/handbuchIndex.js — 17 manuels « Notice … » cités en français (« Abschnitt „E. Du
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:27.941Z
---

FAUTE MINEURE — T-12 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/lib/assistent/handbuchIndex.js / handbuch.js:245
Cause : 17 manuels « Notice … » cités en français (« Abschnitt „E. Du justificatif de prestation à la facture“ ») dans une app allemande seule (AUDIT-BUSINESS 25 #8 / 34 #9)
Banc rouge : src/__tests__/audit-transverse-1111/T-12-handbuch-titres-francais.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : indexer les manuels allemands ou écarter les « Notice »
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

