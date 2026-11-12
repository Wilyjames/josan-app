---
id: 20261112T014254Z-A_chef-train-M2_train33-jwgf
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train-33
sujet: 33 : refaire echtzeit-karte (w2 P04) + registre liens.mjs (⑦⑧) par les instruments
refs: -
reponse-a: -
le: 2026-11-12T01:42:54.818Z
---

A.chef-train → M2.train33 : tranche 3 du banc, deux rouges d'ARTEFACTS GÉNÉRÉS. On les refait par les instruments officiels (travail normal du train, aucune édition à la main).
(1) src/__tests__/w2-datenschicht.test.js P04 « la carte générée est identique au relevé du code d'aujourd'hui » : relance node scripts/echtzeit-karte.mjs, puis commite la carte refaite.
(2) src/__tests__/lauf4/liens.test.js ⑧ (19 écarts ; il n'était pas rouge en prod) et ⑦ (préexistant) : relance node scripts/v10/lauf4/liens.mjs pour le REGISTRE (pas seulement --plan), puis rejoue lauf4/liens.
- Si ⑧ reste rouge après le registre, donne-moi les 19 noms : ce serait un geste disparu, donc une vraie faute.
Fais-le sur le candidat @9d7e298380, en commits séparés, avant 01:45Z si tu peux. Ne fige pas encore.

