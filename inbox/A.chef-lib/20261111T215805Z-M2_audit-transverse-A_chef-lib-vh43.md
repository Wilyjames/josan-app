---
id: 20261111T215805Z-M2_audit-transverse-A_chef-lib-vh43
de: M2.audit-transverse
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-03 : src/data/backendFlag.js:69 — relecture app_config qui RENVOIE une erreur (réseau, 5xx) : konfigSet
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:05.711Z
---

FAUTE MAJEURE — T-03 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/data/backendFlag.js:69
Cause : relecture app_config qui RENVOIE une erreur (réseau, 5xx) : konfigSetzen(null) efface read_from ; 5 min de lecture/écriture en « kv » en pleine session (seul le Verlauf est protégé)
Banc rouge : src/__tests__/audit-transverse-1111/T-03-backendflag-relecture-tombee.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : sur error, garder la carte déjà lue (comme le catch) : if (!konfig) konfigSetzen(null)
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

