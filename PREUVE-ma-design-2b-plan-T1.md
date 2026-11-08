# PREUVE ma-design-2b PLAN T1 — C.rel-css — claude/ma-design-2 @ aae88432a5 (w843 / 9sy0, demande A n1wt)

Verdict (responsive) : **À REPRENDRE** pour M1. Tout le reste est conforme, et le contrôle de débordement 1024–1150 est vert.

- La tête contient la coque 70a027a442 (.mx-side). Invariants 22520 / 1901 / 21440.
- Harnais : welt=palette, mid=ma-13, onglet Plan. 14 tailles + 1100 et 1150, × clair/sombre (RESPONSIVE-PLAN-16x2-T1.log) :
  - aucun défilement horizontal ;
  - tous les éléments sont touchés en leur centre (20 au téléphone, 28 au bureau), jamais sous Josan, le FAB, la barre ou .mx-side ;
  - aucun mot coupé.
- **1024, 1100, 1150 avec .mx-side** (contenu de 232 px jusqu'au bord droit) : 0 débordement. Le défaut du Profil ne se reproduit pas sur le Plan.

## M1 (majeur) — le bouton « digital erfasst ✓ » est coupé par la carte de service de 320 à 375
- La rangée .mx-sc-a est en nowrap, dans .mx-sc qui a overflow:hidden (ma-app.js L250). Le bouton dépasse de +70 px à 320, +30 à 360 et +15 à 375, dans les 5 cartes de la semaine, dans les deux thèmes.
- À 320, son libellé se lit « digital » (plan-karte-320.png) et son centre (312) est hors de la carte (304) : seule la partie gauche répond au tap. À partir de 390, c'est OK.
- 375 est la taille de l'iPhone SE/mini.
- Correctif : `.maapp .mx-sc-a{flex-wrap:wrap}` (ou un passage à la ligne de la rangée ≤ 389 px).

## Mineur
- m1 : .mx-sc-k (« Auftraggeber A · A-2291 ») est coupé net à 320 (text-overflow:clip). text-overflow:ellipsis serait plus lisible.

## Hors de ma part
La porte pixels (5,74 % à 390), les écarts voulus, viewAs/nurLesen et le seed hors bundle reviennent à C.rel-k4.
