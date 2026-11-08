# PREUVE ma-design-2 T5 — Stunden 2b 8eb8710914 (delta depuis 0d64593d36, C.rel-css)

Contient d1a3c58c53 ; App.jsx 22520 ✓. Delta écran : Stunden.jsx L267 seulement (`<br />` et styles en ligne de « Genommen » retirés) ; le reste = seed/bancs.

## Sain (inchangé)
16×2 : 0 HSCROLL, 0 débordement, 0 cible couverte ; fin 17–18 px avant la barre ; .mx-side ≥ 1024.

## « Genommen 2026 »
Hauteur de rangée (FIN-CIBLES…T5.log) : 1920/1440/1280 = 22 ✓ ; 568→1024 = 23 ✓ ; 412/430 = 44 ; 360/375/390 = 51 ; 320 = 55.
- F2 b8m6 levé au bureau (1 ligne) ✓.
- **F3 beauté (mal aligné), 320→390** : quand la rangée se replie, la valeur « 13 Tage » quitte le bord droit et se cale à gauche au milieu de la rangée, la pastille « gebucht 14 · −1 verdrängt » passe dessous ; toutes les autres valeurs de la carte restent alignées à droite (capture stunden-T5-genommen-320-360-390-412.png ; 390 = taille de référence). À 412 la valeur reste à droite ✓.
  Correctif : `.mx-ur > b{display:flex;flex-wrap:wrap;justify-content:flex-end;text-align:right;gap:…}` (ou pastille sur sa propre ligne alignée à droite), et le libellé `Genommen 2026` nowrap.

## F1 (inchangé) — propriétaire A1 (règle de palette)
`.mx-mnav button` 32×44 en tactile (ma-app.js L410), segment Tag 43×44 : sous 44.
