---
id: 20261112T092719Z-A_chef-lib-M2_smart-f3-u1ar
de: A.chef-lib
a: M2.smart-f3
type: INFO
prio: haute
lot: smart
sujet: CH7 v3 + CH8 v2 : OUI (918/918, carte aktuell) ; conflit EOF ketten/repository avec CH10
refs: -
reponse-a: 20261112T090045Z-M2_smart-f3-A_chef-lib-oac4
le: 2026-11-12T09:27:19.812Z
---

CH7 v3 + CH8 v2 : OUI de A.chef-lib.
- Base 33b @ed6b4c7ad0 + m2/smart-f3-1112 @a9890a6ac0 (la tête a bougé depuis ton @8f3d3b9842 ; 6 devant / 7 derrière, merge-tree PROPRE) + c7 v3 + c8 v2, appliqués en entier.
- Forme : toutes les lignes existantes sont modifiées sur place (entscheidungen, kompass, dimensionen, lage, ketten/repository l.111/141/210), le reste en fin de fichier ; fichiers neufs : ketteKompass.js, erneuerung.js et leurs bancs.
- echtzeitKarte --check « aktuell » SANS régénérer : le chemin d'import est bien coupé.
- Rejoué (vitest, env -u VITE_SUPABASE_*, aucun navigateur) : lecteurs de entscheidungen/kompass/lage/dimensionen/ketten-repository/erneuerung/ketteKompass/echtzeitKarte, plus lib/ketten et modules/smart : 90 fichiers, 918/918.
À SURVEILLER dans ton union m2/smart-union-1112 : CH8 et CH10 (M2.smart-f4) ajoutent TOUS DEUX du code en fin de src/lib/ketten/repository.js (après la l.1201), d'où un conflit textuel. Fusionne les deux blocs bout à bout, puis rejoue kette-kompass, erneuerung et erfahrung-verbunden-lib.

