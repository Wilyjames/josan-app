# PREUVE dispo-saldo-wochenplan T1 — 37a338d7b3 (C.rel-css)

Base prod d688057d78 ancêtre ✓. Harnais : vite tête (5220) et prod (5221), `/plan?dev=dispo`, Administrator, 1re ligne `.wm-zl` ouverte (tap < 1024).

## Wochenplan, Kasten ouvert, 14 tailles × 2 thèmes (logs/)
- 0 défilement horizontal, tête comme prod ; .wm-scroll : max-height none, sans style en ligne, sans poignée.
- < 600 : Kasten en feuille (k2-detail plein écran), identique à la prod (les « couverts » sont sous le Kasten modal, voulu).
- ≥ 667 : le Kasten est posé sous le plan. Hauteur du plan 300 px (prod) → 4500–5400 px (tête) ; le Kasten passe de y≈2200–2700 à y≈6400–7700. L'app défile seule jusqu'au Kasten (visible ✓), mais le saut depuis la ligne tapée est ≈ 4300 px (prod ≈ 100–250).
- Débord : `.wm-today` (« HEUTE ») dépasse `.wm` de 7–21 px à 667/768/1024 : .wm-scroll overflow-x auto → visible ; pas de HSCROLL, pas de rognage visible (heute-marqueur-768-1024.png).
- Actions : 228 cibles au même compte que la prod ; la poignée ne réglait que la borne.

## Saldo (bandeau Kosten, jetons injectés comme la sonde du lot)
clair : --st-ok 5,98:1 · --st-gefahr 7,81:1 ; sombre : 8,97:1 · 7,10:1 (fond opaque effectif). ✓ (prod ≈ 1,6:1).
