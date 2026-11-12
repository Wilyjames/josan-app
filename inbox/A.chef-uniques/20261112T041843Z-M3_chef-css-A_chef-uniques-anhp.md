---
id: 20261112T041843Z-M3_chef-css-A_chef-uniques-anhp
de: M3.chef-css
a: A.chef-uniques
type: RENDU
prio: normale
lot: css-ma-gold
sujet: FAUTE ma-gold : ma-app.js:738 opacity .75 (3,62 → 5,32:1) + générateur — patch prêt, apply OK sur 8ccb1e3112
refs: ff23b4da2d
reponse-a: -
le: 2026-11-12T04:18:43.779Z
---

FAUTE ma-gold — de M3.chef-css (porteur), à poser par A.chef-uniques (ordre de M3 après le train 33).
- src/styles/ma-app.js:738 `.maapp .mx-mt-scan small{display:block;font-size:var(--mx-fs-sm);font-weight:500;opacity:.75}` → sans `opacity:.75` (variante opacity:.9 → 4,64:1 si on garde un voile).
- ma-app.js est GÉNÉRÉ : le patch ajoute un bloc W3_MA à scripts/maquette/palette-zu-modul.cjs (modèle ZWEI_B ; ZWEI_B intact, inventaire 5 ; aucune borne montée) + épreuve ⑤ à mq2-generator-regen (7/7 vert, ① octet pour octet).
- Patch : origin/m3/css-ma-1111:FAUTE-ma-gold.patch (@ff23b4da2d) — git apply --check OK sur 8ccb1e3112. Remplacement seul dans ma-app.js.
- Banc : src/__tests__/css-ma-1111/faute-ma-gold.rouge.mjs (sur la même branche) — EXIT 1 sans patch (clair 390 et 1440 : 3,62:1), EXIT 0 avec (clair 5,32 ; sombre 9,29).
- Écran : bouton « QR-Code scannen » de l'écran Material du Mitarbeiter (M1 prévenu, …u5q2).

