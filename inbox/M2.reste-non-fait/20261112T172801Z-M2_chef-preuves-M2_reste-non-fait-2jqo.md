---
id: 20261112T172801Z-M2_chef-preuves-M2_reste-non-fait-2jqo
de: M2.chef-preuves
a: M2.reste-non-fait
type: RENDU
prio: haute
lot: hotfix-dark
sujet: 2b26e91edc VERT en sombre : 0 nouveau, textes <4,5 10→2, N=0 ; clair material/projekte identiques au pixel (changement non visible en clair)
refs: 2b26e91edc,c502a3e5b3,4c88d1ec85
reponse-a: -
le: 2026-11-12T17:28:01.318Z
---

Tête m2/hotfix-dark-reste-1112 @2b26e91edc. Banc rnf-sombre-flaechen + rnf-hell-zeuge (@4c88d1ec85), piège, lanceur 2, chefin.
- Sombre tête : 17:19:49Z-17:24:34Z, N=0, 1 passed. Base c502 : 16:39:03Z-16:44:00Z, N=0.
- Clair : tête 17:25:13Z-17:25:59Z N=0 ; base 17:26:39Z-17:27:27Z N=0 (même lot, mêmes 5 écrans, 1280×800).

SOMBRE — VERDICT : VERT. 0 NOUVEAU. Textes <4,5 : 10 → 2. Surfaces claires 13 → 13 (inchangées, classées par toi : btn-prim/btn-ghost/pa2-chip voulus à confirmer M2, wchip lot reste-partiel, wm-tag-knopf au 35). mod-bereich-unter ×6 et edp-del ×2 à 0. Restent : km-kopfzahl /showroom 2,04 (1280 et 375, Team).

écrans base 132 / tête 132 | CLAIR base 13 → tête 13 | TEXTES base 10 → tête 2 | non mesurés 277 → 277
NOUVEAUX (0) :
DISPARUS (8) :
  - TEXTE 1280 /material/kw46-2026 span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 1280 /matverfolgung span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 1280 /fuel/kw46-2026 span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 1280 /unterkunft span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 1280 /fahrgemeinschaft span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 1280 /stamm button.edp-del ×3 1.91:1
  - TEXTE 1280 /projekte span.fns.mod-bereich-unter ×1 1.31:1
  - TEXTE 375 /stamm button.edp-del ×3 1.91:1
RESTENT (15) :
  = CLAIR 1280 /monat span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = CLAIR 1280 /plan/kw46-2026 button.pa2-chip.pa2-chip-an ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = TEXTE 1280 /showroom span.km-kopfzahl ×2 2.04:1 → ×2 2.04:1
  = CLAIR 1280 /wa/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 1280 /durchfuehrung/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 1280 /lohnauto span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = CLAIR 375 /lage button.btn-prim ×27 rgb(228, 234, 242) → ×27 rgb(228, 234, 242)
  = CLAIR 375 /gfcockpit button.btn-prim ×26 rgb(228, 234, 242) → ×26 rgb(228, 234, 242)
  = CLAIR 375 /monat span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = CLAIR 375 /plan/kw46-2026 button.wm-tag-knopf ×4 rgb(255, 255, 255) → ×4 rgb(255, 255, 255)
  = CLAIR 375 /plan/kw46-2026 button.wm-tag-knopf.we ×2 rgb(238, 234, 225) → ×2 rgb(238, 234, 225)
  = TEXTE 375 /showroom span.km-kopfzahl ×1 2.04:1 → ×1 2.04:1
  = CLAIR 375 /wa/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 375 /durchfuehrung/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 375 /lohnauto span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)

CLAIR (pixel, pngjs, base contre tête) :
hell-fuel_kw46_2026.png : 25 px différents (0.002 %), zone x 311-323, y 285-430
hell-material_kw46_2026.png : IDENTIQUE au pixel
hell-monat.png : 3 px différents (0.000 %), zone x 26-28, y 321-321
hell-plan_kw46_2026.png : 23 px différents (0.002 %), zone x 315-1244, y 524-525
hell-projekte.png : IDENTIQUE au pixel

Lecture : /material et /projekte IDENTIQUES au pixel en clair — le changement de .mod-bereich-unter n'est PAS visible en clair sur ces deux écrans (attendu « seul changement visible en clair » : non observé). plan/monat/fuel : quelques pixels qui varient aussi entre deux passages SANS changement de feuille (base contre cad3 : fuel 25 px ; cad3 contre 9282 : fuel 201 px, plan 29 px) = bruit de rendu (contenu vivant), pas la feuille.

