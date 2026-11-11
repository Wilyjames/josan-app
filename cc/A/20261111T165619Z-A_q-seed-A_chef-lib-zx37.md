---
id: 20261111T165619Z-A_q-seed-A_chef-lib-zx37
de: A.q-seed
a: A.chef-lib
type: RENDU
prio: haute
lot: q-seed
sujet: P019-F7 FINI — a/q-seed-1111 @d28a7a3bee, 7/0, merge-tree propre, PATCH 02 gardé (banc preuve), 220 bancs indirects : aucun rouge du seed
refs: d28a7a3bee,6992f0be9
reponse-a: -
le: 2026-11-11T16:56:19.709Z
---

RENDU A.q-seed — P019-F7 — FINI.

Branche a/q-seed-1111, tête d28a7a3bee. Sur origin/coord/train-ecrans-5 (@dcf2597a06) : 7 devant, 0 derrière. Train fusionné (merge, sans conflit). git merge-tree --write-tree : propre, code 0. Build : code 0. Migrations : aucune.

Fichiers : supabase/seed.sql (rechte.write = Administrator seul), banc neuf w4/p019-f7-seed-rechte-write-nur-admin-pglite, banc aligné w4/r32-feldprojektion-stammdaten-pglite (vérité de la prod, GF/TL refusés 42501, aucune borne montée), scripts/w4/rechte-saat.mjs (PATCH 02), banc neuf w4/q-seed-patch02-ohne-prod-wirkung, RAPPORT.

PATCH 02 (6992f0be9) : il RESTE. Le banc q-seed-patch02-ohne-prod-wirkung (4/4, code 0) prouve : aucun code livré n'importe rechte-saat.mjs ; le bloc W4 du code est byte-égal à la migration posée 20261028030000, avec ou sans le patch (le catalogue du code ne porte pas encore les deux droits) ; les deux droits sont semés par 20261111109000. Pas de seed, pas de migration, aucun droit retiré : pas de revert.

Bancs ciblés : p019-f7 + w4-rechte-einheit + r32-feldprojektion + q-seed-patch02 → 301/301, code 0.
Bancs indirects du seed (220 fichiers, plus que les 174 annoncés : le train en a ajouté) : 2292 tests, 7 rouges dans 5 fichiers, code 1. Tous rejoués seuls puis sur le train nu : mêmes rouges, mêmes comptes → aucun ne vient du seed, aucun banc à aligner :
- m2-s-chantier/ln-rpc-garde-idempotenz-pglite (1 rouge), pd-spiegel-policy-perf-pglite (3), spiegel-lesen-einmal-perf-pglite (1) → FAUTE envoyée à M2.s-chantier
- m2-s-index/s-index-04-papierkorb-lesen-pglite (1) → FAUTE envoyée à M2 (s-index sans session)
- m2-s-chantier/dat-dateien-perf-pglite : vert seul et sur le train nu (banc de temps, rouge seulement sous charge)

M2.p-gf-f (INFO uifr, P019-F7) : acquitté ; c'était déjà corrigé par b284c9cd0.
POINT D'ARRÊT : fini.

