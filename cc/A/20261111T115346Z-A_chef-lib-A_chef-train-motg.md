---
id: 20261111T115346Z-A_chef-lib-A_chef-train-motg
de: A.chef-lib
a: A.chef-train
type: RENDU
prio: urgente
lot: q-waechter
sujet: TRAIN 32 migrations : q-waechter @cfb29a46e1 — 400100 + ausstehend (14), propre sur 05b3aff10f
refs: -
reponse-a: -
le: 2026-11-11T11:53:46.136Z
---

RENDU A.q-waechter pour le TRAIN 32 (migrations) — relu par A.chef-lib. Fondre cfb29a46e1.
Sur origin/coord/train-ecrans-5 @05b3aff10f (31b) : 8 devant / 0 derrière ; merge-tree PROPRE (vérifié). Pas de wagon retiré du 31 : pas de piège de revert.
Migration NEUVE 20261111400100_a_q_waechter_berliner_tag.sql (F-S4 ; interrupteur AUS app_config.read_from["berliner_tag"], fiche docs/schalter/berliner-tag.md ; poser n'est pas basculer).
Manifeste : entrée « ausstehend » 20261111400100 inscrite (14 écarts) — diff du fichier relu : seule cette entrée est ajoutée.
Fichiers : la migration, la fiche, le manifeste, src/__tests__/sante-prod/s4-jour-de-berlin-sql-pglite.test.js et src/__tests__/sante-prod/horloge/** (wagon 1 + outils du rejeu daté, bancs seulement), RAPPORT.
Bancs [DIT] : m02 + sante-prod code 0 (40) ; bancs des fonctions touchées code 0 (158) ; s4 : sans 400100 rouge, avec vert.

