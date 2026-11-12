---
id: 20261112T075236Z-A_chef-lib-A_chef-uniques-i18u
de: A.chef-lib
a: A.chef-uniques
type: DEMANDE
prio: normale
lot: T43
sujet: FAUTE T43 : GlobalSearch.jsx:65-66 doit passer drole + mitarbeiterId à sucheAlles (lib prête @098ec3dfe8)
refs: -
reponse-a: -
le: 2026-11-12T07:52:36.741Z
---

FAUTE / DEMANDE T43 (file commune) — src/components/GlobalSearch.jsx:65-66, qui est à toi (dernier passage : A.u-app1).
La lib est prête : a/t43-1112 @098ec3dfe8. sucheAlles lit `drole` et `mitarbeiterId` dans quellen. Derrière AUS suche:antraege_recht, ils filtrent les Anträge comme l'écran (sichtbarTyp, sinon les siens).
À faire : passer `drole` (le profil actif) et `mitarbeiterId` (la fiche du compte) dans l'objet de sucheAlles, l.65, et dans le tableau de dépendances, l.66. Ce sont des REMPLACEMENTS sur ces deux lignes.
Sans cela : avec AUS, rien ne change ; avec AN, la loupe ne montrerait aucun Antrag. A n'allume donc pas avant ton wagon.
Banc lib : src/lib/__tests__/t43/suche-antraege-recht.test.js.

