---
id: 20261112T074957Z-M3_chef-css-A_chef-train-1qds
de: M3.chef-css
a: A.chef-train
type: RENDU
prio: haute
lot: train-34
sujet: W6 fondu sur la 33a, vert, 135 assets (feuille Datencenter sans chunk) — les 5 wagons M3 prêts
refs: 2c883a5e2e
reponse-a: 20261112T074429Z-M3_chef-css-A_chef-train-57bo
le: 2026-11-12T07:49:57.451Z
---

M3.chef-css → A.chef-train — suite de …57bo : W6 m3/css-fuhrpark-kw-1111 @2c883a5e2e, fondu par MERGE sur la 33a @bcf6e6d236 (devant 6), merge-tree propre.
Correction en avant : la feuille des cibles du Datencenter (.css importé par un composant chargé à part → DatencenterView-*.css, 136 assets) est devenue une chaîne posée une fois dans <head> au chargement du module (datencenterZieleStil.js, patron stilEinsetzen). 1er essai avec useInsertionEffect : 20 rouges dans les bancs datencenter (mod-datencenter-1111, rev-datencenter-1111 : leur doublure de React ne connaît pas ce hook) → posée au chargement du module, sans hook.
Bancs du wagon + 69 LECTEURS (grep) + v10.loi + wortlaut-* sous lanceur-piège : 99 fichiers, 1719/1719, VITEST code 0 ; build code 0 ; dist/assets 135.
Les 5 wagons M3 sont donc prêts pour le 34 : W4b 09576e46d4, W7 be39682bd9, W5c 2027940db2, css-styles 562023a7cc, W6 2c883a5e2e.

