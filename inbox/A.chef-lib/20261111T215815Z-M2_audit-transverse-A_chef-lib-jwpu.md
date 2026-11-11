---
id: 20261111T215815Z-M2_audit-transverse-A_chef-lib-jwpu
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-07 : src/lib/assistent/fachfragen.js:107-113 — « KW 53 2025 » acceptée (2025 a 52 semaines) : compare la KW 1/2026
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:15.557Z
---

FAUTE MINEURE — T-07 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/lib/assistent/fachfragen.js:107-113 (seiteAus)
Cause : « KW 53 2025 » acceptée (2025 a 52 semaines) : compare la KW 1/2026 sous le titre KW 53/2025
Banc rouge : src/__tests__/audit-transverse-1111/T-07-fachfragen-kw53-inexistante.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : appeler kwGibtEs comme faktenraum
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

