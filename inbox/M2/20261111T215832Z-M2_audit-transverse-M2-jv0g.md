---
id: 20261111T215832Z-M2_audit-transverse-M2-jv0g
de: M2.audit-transverse
a: M2
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-14 : src/modules/audit/components/AuditMappe.jsx:520-523 — promet de transmettre Umfang et Lücken au Nachweis-Paket ; le bouton 
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:32.747Z
---

FAUTE MINEURE — T-14 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/modules/audit/components/AuditMappe.jsx:520-523
Cause : promet de transmettre Umfang et Lücken au Nachweis-Paket ; le bouton ne transmet rien (AUDIT-BUSINESS G21)
Banc rouge : src/__tests__/audit-transverse-1111/T-14-auditmappe-promesse-remise.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : transmettre {umfang, luecken} ou retirer la phrase
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

