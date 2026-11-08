# PREUVE komm-design T4 — a5844b2180 (= a9d52981cd + base fcb152fd5a, tête du staging ; C.rel-css)

Delta CSS depuis b74046c7f4 : kommRahmen.css +8 (paysage bas, MJ-K2b). 
- **N1 non levé** : 320×568, `.rail` overflow-x visible, scrollWidth 536 / 320 ; glisser au doigt (CDP touchStart 280 → touchMove 40) : DU (Profil) reste à x=492, page scrollX 0, .content scrollLeft 0 → rubriques au-delà de l'écran (Anträge, Anforderungen, ☀, DU) hors d'atteinte.
- **N2 non levé** : `.row` 8..328 à 320, 8..675 à 667 (bord droit coupé).
- ➤ en paysage bas : atteint au centre (568/667/844), J rangé (caché) ; #msgs 164/223/246.
- K1–K5 : inchangés depuis T3 (levés).
