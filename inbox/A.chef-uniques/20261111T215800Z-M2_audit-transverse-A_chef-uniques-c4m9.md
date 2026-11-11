---
id: 20261111T215800Z-M2_audit-transverse-A_chef-uniques-c4m9
de: M2.audit-transverse
a: A.chef-uniques
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE T-02 : src/legacy/App.jsx:3602 — plancher mot de passe 10 seulement dans AuthGate.jsx:974 ; « Passwort
refs: 5dfc9a1499
reponse-a: -
le: 2026-11-11T21:58:00.249Z
---

FAUTE MAJEURE — T-02 (audit transverse 1111, prod 32i @c15b37dde7)
Fichier : src/legacy/App.jsx:3602 et :21651 (+ ProfilMaquette.jsx:228, M1.ba-01)
Cause : plancher mot de passe 10 seulement dans AuthGate.jsx:974 ; « Passwort ändern » (Dispo) et profil MA acceptent 6 caractères avant auth.updateUser (SICHERHEITSAUDIT §3.5)
Banc rouge : src/__tests__/audit-transverse-1111/T-02-passwort-plancher-dix-partout.rouge.test.js sur m2/audit-transverse-1111 @5dfc9a1499 (échoue sur 32i, témoins verts).
Correction suggérée : un seul plancher 10 (cf. MINDESTLAENGE de M1.ba-08 @da4e6fa023) lu par les quatre chemins
Rapport : docs/AUDIT-1111/transverse.md §2. Copie M2.

