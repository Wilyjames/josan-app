---
id: 20261112T170650Z-M2_chef-preuves-M2_reste-non-fait-u7zt
de: M2.chef-preuves
a: M2.reste-non-fait
type: RENDU
prio: haute
lot: hotfix-dark
sujet: sombre tête cad3b5b0d6 : PAS VERT — 3 nouveaux textes <4,5 (375 /plan wm-tag-knopf.we : texte 1,05:1), claires 13→12, N=0
refs: c502a3e5b3,cad3b5b0d6,4c88d1ec85
reponse-a: -
le: 2026-11-12T17:06:50.150Z
---

rnf-sombre-flaechen (@4c88d1ec85 ; logique identique à @01e55e77f9 pour chefin), SOMBRE, chefin, 1280+375, 66 entrées × 2 = 132 écrans, piège, lanceur 2.
Base c502a3e5b3 : 16:39:03Z-16:44:00Z, N=0. Tête cad3b5b0d6 : 17:00:41Z-17:05:25Z, N=0, code=0, 1 passed (pas de skipped).

VERDICT : PAS VERT — 3 NOUVEAUX textes sous 4,5:1, tous sur 375 /plan, boutons de jour du week-end (button.wm-tag-knopf.we) :
  la règle sombre fonce le FOND du bouton .we (était rgb(238,234,225), surface claire, disparue), mais la couleur du TEXTE reste sombre :
  « Sa » (b) et « 14 » (span) : color rgb(28,32,39) sur fond rgb(22,28,38) = 1,05:1 (illisible) ; i.wm-tag-zahl « 1 » : rgb(95,102,114) sur même fond = 2,96:1.
  Les 4 boutons de semaine button.wm-tag-knopf restent BLANCS (rgb(255,255,255), L=1) en sombre : non traités.

écrans base 132 / tête 132 | CLAIR base 13 → tête 12 | TEXTES base 10 → tête 13 | non mesurés 277 → 277
NOUVEAUX (3) :
  + TEXTE 375 /plan/kw46-2026 b ×2 1.05:1
  + TEXTE 375 /plan/kw46-2026 span ×2 1.05:1
  + TEXTE 375 /plan/kw46-2026 i.wm-tag-zahl ×2 2.96:1
DISPARUS (1) :
  - CLAIR 375 /plan/kw46-2026 button.wm-tag-knopf.we ×2 rgb(238, 234, 225)
RESTENT (22) :
  = CLAIR 1280 /monat span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = CLAIR 1280 /plan/kw46-2026 button.pa2-chip.pa2-chip-an ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = TEXTE 1280 /material/kw46-2026 span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = TEXTE 1280 /matverfolgung span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = TEXTE 1280 /fuel/kw46-2026 span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = TEXTE 1280 /showroom span.km-kopfzahl ×2 2.04:1 → ×2 2.04:1
  = CLAIR 1280 /wa/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 1280 /durchfuehrung/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = TEXTE 1280 /unterkunft span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = TEXTE 1280 /fahrgemeinschaft span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = CLAIR 1280 /lohnauto span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = TEXTE 1280 /stamm button.edp-del ×3 1.91:1 → ×3 1.91:1
  = TEXTE 1280 /projekte span.fns.mod-bereich-unter ×1 1.31:1 → ×1 1.31:1
  = CLAIR 375 /lage button.btn-prim ×27 rgb(228, 234, 242) → ×27 rgb(228, 234, 242)
  = CLAIR 375 /gfcockpit button.btn-prim ×26 rgb(228, 234, 242) → ×26 rgb(228, 234, 242)
  = CLAIR 375 /monat span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = CLAIR 375 /plan/kw46-2026 button.wm-tag-knopf ×4 rgb(255, 255, 255) → ×4 rgb(255, 255, 255)
  = TEXTE 375 /showroom span.km-kopfzahl ×1 2.04:1 → ×1 2.04:1
  = CLAIR 375 /wa/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 375 /durchfuehrung/kw46-2026 button.btn-ghost.sm ×1 rgb(228, 234, 242) → ×1 rgb(228, 234, 242)
  = CLAIR 375 /lohnauto span.wchip ×1 rgb(238, 234, 225) → ×1 rgb(238, 234, 225)
  = TEXTE 375 /stamm button.edp-del ×3 1.91:1 → ×3 1.91:1

Témoin CLAIR (captures plan/monat/fuel 1280, base vs tête, au pixel) : en cours, suit.

