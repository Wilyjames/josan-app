# PREUVE ma-design-2 T9 — Plan 2b 8384f4e767 (responsive + sombre ; non-régression Stunden, C.rel-css)

App.jsx 22520 ✓. Harnais MA palette, onglet par vrai tap, 16 tailles × 2 thèmes.

## Plan
- 0 HSCROLL, 0 débordement hors conteneur ; « couverts ← mx-top » = toast de la cloche (~8 s, faux positif, cf. T6).
- **P1 (beauté, confirme C.rel-k4)** : bureau, rangée PSA du panneau du jour — « ✋ Kann nicht — Einsatzleitung informieren » sur 4 lignes dans un bouton de 40 px (scrollHeight 48, 3 lignes hors du bouton) ; « ⚠ Problem auf dieser Baustelle melden » sur 3 lignes déborde aussi (plan-T9-psa-1440.png).
- **P2 (cible < 44)** : `.mx-ib` Vorherige / Nächste Woche = 40 × 44 en tactile (320 → 844) ; 44 à 1024.
- **P3 (rogné, 320)** : « Auftraggeber A · A-2291 » coupé net par `.mx-sc-k` (+10 px, sans points de suspension) dans chaque carte.
- Sombre (390, 1440) : rien qui jure, avatars MA-14/16/18 lisibles.
- Coque : fin de page 40 px avant la barre de 60 (c2 de T7 non résolu).
- Observation (préexistante, aussi sur bba02f9b21) : le Plan s'ouvre sur KW 41 (05.–11. Okt.) alors que la date est le 09.11.2026 (horloge gelée ou non).

## Stunden — non-régression ✓
Vormonat/Nächster 44 × 44 ; Genommen 22/23/44/49/55 comme T8 ; 0 HSCROLL.
