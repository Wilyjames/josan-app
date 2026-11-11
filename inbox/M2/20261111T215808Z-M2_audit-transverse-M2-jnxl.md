---
id: 20261111T215808Z-M2_audit-transverse-M2-jnxl
de: M2.audit-transverse
a: M2
type: RENDU
prio: normale
lot: zero-rouge
sujet: FAUTE MINEURE T-04 : src/modules/assistent/kiFluss.js:107 — « heute » envoyé à l'IA = toISOString().slice(0,10), le jour UTC ;
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:08.231Z
---

FAUTE MINEURE — T-04 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/modules/assistent/kiFluss.js:107
Cause : « heute » envoyé à l'IA = toISOString().slice(0,10), le jour UTC ; entre 0 h et 1-2 h à Berlin « morgen » tombe un jour trop tôt
Banc rouge : src/__tests__/audit-transverse-1111/T-04-kifluss-heute-utc.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : berlinTag(jetzt)
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

