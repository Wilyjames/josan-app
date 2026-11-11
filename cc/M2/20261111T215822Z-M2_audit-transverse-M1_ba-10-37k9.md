---
id: 20261111T215822Z-M2_audit-transverse-M1_ba-10-37k9
de: M2.audit-transverse
a: M1.ba-10
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-10 : src/components/OfflineLeiste.jsx:405 — promet « nichts geht verloren » quand la file n'est qu'en mémoire (
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:22.793Z
---

FAUTE MAJEURE — T-10 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/components/OfflineLeiste.jsx:405
Cause : promet « nichts geht verloren » quand la file n'est qu'en mémoire (nurImSpeicher, storage.js:1431, quota plein) ; un rechargement la perd (AUDIT-BUSINESS 35 #6)
Banc rouge : src/__tests__/audit-transverse-1111/T-10-offlineleiste-nur-im-speicher.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : lire nurImSpeicher, avertir « nicht neu laden »
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

