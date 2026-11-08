# PREUVE ma-design-2 T6 — Stunden 2b 844afa89d3 (delta depuis 8eb8710914, C.rel-css)

Delta : coque 471f0f9266 fusionnée, styles en ligne → maDesign2/stil.js, Vormonat/Nächster 44 px. App.jsx 22520 ✓.

- **F1 levé** : `.mx-mnav` Vormonat / Nächster Monat = 44 × 44 à toutes les tailles (FIN-CIBLES…T6.log).
- Reste mineur : segment « Tag » 43 × 44 en tactile (1 px), Tag/Woche/Monat 25 px de haut au bureau souris.
- 16×2 : 0 HSCROLL, 0 débordement ; fin 17 px ; .mx-side ≥ 1024.
- Cibles « couvertes » Vormonat/Nächster ← `.nbell-ruf` : toast « Neue Benachrichtigung » de la cloche (prod, 59049ed03b), visible ~8 s après le chargement (3,9 → 11,5 s) puis absent → faux positif de chronologie, voulu (stunden-T6-toast-390.png).
- **F3 NON levé** : « Genommen 2026 » à 320/360/375/390 identique à T5 (hauteurs 55/51/51/51, « 13 Tage » calé à gauche au milieu, pastille dessous) — stunden-T6-genommen-320-360-390-412.png.
