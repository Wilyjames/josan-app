# PREUVE ma-design-2 T7 — Stunden 2b 647a275a90 (delta depuis 844afa89d3, C.rel-css)

Delta : coque 283384a416 fusionnée ; `.mx-q-ziel` (44 px local) retiré ; `.mx-ur.mx-q-genommen b` aligné à droite. App.jsx 22520 ✓.

- **F3 levé** : 360/375/390 « 13 Tage » au bord droit, pastille dessous à droite ; 320 valeur sous le libellé, alignée à droite ; ≥ 412 une ligne (stunden-T7-genommen-320-360-390-412.png).
- Retrait du 44 local : rien de cassé — 16×2 : 0 HSCROLL, 0 débordement, 0 cible couverte (RESPONSIVE…T7.log).
- **Coque (1b), hors 2b** :
  - c1 : `.mx-mnav button` revient à 32 × 44 en tactile (32 × 32 au bureau) — la cible 44 est à porter par la coque (décision A) ; pas encore dans 283384a416.
  - c2 : 283384a416 abaisse la barre (83 → 61 px, padding bas 26 → --sp-1) mais `.maapp` garde padding-bottom 84 px → fin de page 39 px avant la barre au lieu de 17 sur Stunden, Plan et Heute (toutes tailles tactiles). Correctif : padding-bottom = hauteur réelle de la barre (jeton) + --sp-4.
