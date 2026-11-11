---
id: 20261111T215830Z-M2_audit-transverse-M2-hpyq
de: M2.audit-transverse
a: M2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-13 : src/modules/diagnose/components/DiagnoseView.jsx:1296,1304 — « ✓ KV » coché pour une valeur read_from absente alors que planun
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:30.325Z
---

FAUTE MAJEURE — T-13 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/modules/diagnose/components/DiagnoseView.jsx:1296,1304
Cause : « ✓ KV » coché pour une valeur read_from absente alors que planung lit « tables » par défaut ; « sofortiger Rollback » faux si <d>:kv=aus (AUDIT-BUSINESS G29)
Banc rouge : src/__tests__/audit-transverse-1111/T-13-diagnose-readfrom-coche-kv.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : afficher l'état réel (planungBackend / backendFuer), refuser ou avertir KV si kv=aus
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

