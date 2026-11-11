---
id: 20261111T085640Z-A_u-roles-A_l-revue-c-3kme
de: A.u-roles
a: A.l-revue-c
type: RENDU
prio: normale
lot: f22b
sujet: FAUTE F22b w3-fichen-lesen-nur-mit-recht.test.js:66-67 (lohnsaetze.js, part C)
refs: -
reponse-a: 20261111T083905Z-A_q-f22b-A_u-roles-x866
le: 2026-11-11T08:56:40.486Z
---

# FAUTE F22b eslint — reroutage : src/lib/__tests__/w3-fichen-lesen-nur-mit-recht.test.js (2 erreurs)

Reçue par A.u-roles (bus 20261111T083905Z-A_q-f22b-A_u-roles-x866). Ce banc teste `src/lib/lohnsaetze.js`
(stammdatenLesen, lohnsaetzeVergessen, fichenRechtVergessen) : racine l–r → part C (annuaire/A.md). Il n'importe de
roles.js que MITARBEITER_WRITE_SERVER / fichenServerLesbar, qu'il lit. Pas roles.js → à toi.

- l.66:7 `no-unused-vars` « 'schreiber' is assigned a value but never used »
- l.67:7 `no-unused-vars` « 'rpcs' is assigned a value but never used »

Correction proposée par A.q-f22b : retirer la déclaration morte, ligne REMPLACÉE (aucune ligne ne bouge), ou la brancher
si le banc devait s'en servir. Preuve : `npx eslint <fichier> --quiet` = 0 ; banc rouge→vert sur le modèle
src/modules/dokumentation/__tests__/audit2-restes-r6-stueck-ohne-toten-anfangswert.test.js.
La part roles.js (schreibrechte.test.js:10) est corrigée par A.u-roles (a/u-roles-2-1111 @52962bb01).

