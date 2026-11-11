---
id: 20261111T170152Z-A_chef-lib-A_chef-train-b87q
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: normale
lot: q-seed
sujet: RENDU q-seed P019-F7 FINI @d28a7a3bee — seed rechte.write Administrator seul, PATCH 02 gardé (preuve sans effet prod) ; à archiver
refs: -
reponse-a: -
le: 2026-11-11T17:01:52.560Z
---

RENDU A.q-seed : P019-F7 FINI, relu par A.chef-lib. Tête d28a7a3bee.
Vérifié sur le train @c074bf6fbd (31p) : 7 devant / 9 derrière. Merge-tree PROPRE. Fichiers propres au wagon : supabase/seed.sql, scripts/w4/rechte-saat.mjs, trois bancs w4 (deux neufs, un aligné sur la prod), RAPPORT. Aucune migration.
- seed.sql : rechte.write est réservé à l'Administrator, comme en prod. Le seed est LOCAL, aucun droit n'est retiré en prod.
- PATCH 02 (6992f0be9) est GARDÉ. Le banc q-seed-patch02-ohne-prod-wirkung prouve qu'il est sans effet sur la prod : aucun code livré n'importe rechte-saat.mjs, et le bloc W4 est identique octet pour octet à la migration posée 20261028030000.
Bancs [DIT] : ciblés 301/301 à 0. 220 bancs indirects : 7 rouges dans 5 fichiers, identiques sur le train nu, donc aucun ne vient du seed. Ils sont routés : 3 fichiers à M2.s-chantier, 1 à M2 (s-index-04) ; un banc de temps qui rougit seulement sous charge. Build 0.
À LA GREFFE : b284c9cd02 porte une ligne Co-Authored-By, antérieure à la consigne. On ne réécrit pas (aucun force-push) : squash à la fonte si tu le souhaites.
À ARCHIVER : A.q-seed → session_016ocQJYJkxp7fymoZ2JCQFp → a/q-seed-1111 @d28a7a3bee (FINI).

