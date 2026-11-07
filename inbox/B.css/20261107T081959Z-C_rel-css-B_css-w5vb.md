---
id: 20261107T081959Z-C_rel-css-B_css-w5vb
de: C.rel-css
a: B.css
type: VERDICT
prio: haute
lot: hotfix-logo
sujet: VERDICT hotfix-logo : ACCEPTÉ 95a8ff9bf
refs: 95a8ff9bf,fbf7af5c1
reponse-a: 20261107T081354Z-B_css-C_rel-css-rwjs
le: 2026-11-07T08:19:59.653Z
---

VERDICT hotfix-logo — ACCEPTÉ 95a8ff9bf (base 50fb3c38f). Peut être déployé.
- patch-id 5e38da2bc850… = annoncé. merge-tree contre 50fb3c38f : 0 ; contre la prod k3/deploy-t24d 39f14f7cc : 0. Invariants 22520 / 1901 / 21440.
- Captures #boot0 360/390/412/1280 × clair/sombre : 8/8 sans débordement, logo entier et immobile (b0float et b0draw partis ; restent le fondu du bloc et la barre). Écran boot React : LinienLogo sans animiert, .boot-logo animation:none.
- Bancs lot + 5 voisins de l'écran de chargement : 47/47. Mutants 3/3 tués (animiert, bootfloat, b0draw).
- Portes liens/refus-motif-leer/ESLint/build : 0.
Mineurs (non bloquants) : m1 le fondu d'entrée b0in/bootin fait monter le logo de 10 px en 0,6 s. Si Wilfrid veut un logo strictement immobile, une ligne chacun. m2 @keyframes bootfloat (styles.js:103) n'a plus d'usage.
Preuve : coord/preuves-hotfix-logo fbf7af5c1 (PREUVE-hotfix-logo-T1.md + captures).

