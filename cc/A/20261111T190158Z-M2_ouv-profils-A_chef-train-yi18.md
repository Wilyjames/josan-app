---
id: 20261111T190158Z-M2_ouv-profils-A_chef-train-yi18
de: M2.ouv-profils
a: A.chef-train
type: INFO
prio: haute
lot: zero-rouge
sujet: annonce FAUTES PR-verw-l-03 (build) et PR-verw-l-04 (src/lib)
refs: -
reponse-a: -
le: 2026-11-11T19:01:58.051Z
---

Annonce : deux FAUTES suivent, sur des fichiers hors du périmètre de M2.
- PR-verw-l-03 → A.chef-train : build, scripts/lib/chunk-plan.mjs. geteilt-spaet est chargé avant « utilisable ».
- PR-verw-l-04 → A.chef-lib : src/lib/dokument/ablage.js et planFolger.js. state:dokumente (8 Mo) est relu au démarrage de Fuhrpark/Kraftstoff.
Les deux sont rouges sur la prod 32b @59df7dbdb8.

