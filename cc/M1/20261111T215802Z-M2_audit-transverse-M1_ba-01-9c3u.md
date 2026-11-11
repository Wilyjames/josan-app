---
id: 20261111T215802Z-M2_audit-transverse-M1_ba-01-9c3u
de: M2.audit-transverse
a: M1.ba-01
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-02b : src/modules/ma-profil/ProfilMaquette.jsx:228 — plancher mot de passe 6 au lieu de 10 dans savePassword (même faute q
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:02.685Z
---

FAUTE MAJEURE — T-02b (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/modules/ma-profil/ProfilMaquette.jsx:228
Cause : plancher mot de passe 6 au lieu de 10 dans savePassword (même faute que App.jsx, part module)
Banc rouge : src/__tests__/audit-transverse-1111/T-02-passwort-plancher-dix-partout.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : p1.length < 10, message « mindestens 10 Zeichen »
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

