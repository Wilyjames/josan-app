# PREUVE komm-design T3 — b74046c7f4 (= 92e7ba8dc8 + gardes ; K1–K5 + sombre + ➤ paysage, C.rel-css)

Contient d135318a7b ✓. Même sonde (14×2×9, data-theme forcé), défilement instantané.

## K1–K5
- **K1 levé** : plus de hauteur fixe ; la page défile (320×568 Chats : #komm-maquette 1135 px, Anträge 771 px), plus de liste à 26/96 px.
- **K2 levé** : en paysage, la dernière ligne s'atteint (page défilée, 0 couvert par J).
- **K3 levé** : 768/1024, plus rien sous « Nach unten ».
- **K4 levé** : sombre, lien « Auf diesem Gerät aktivieren » 6,71:1 sur la carte sombre (clair 6,56:1).
- **K5 levé** : ☀ (team.rail.set) et DU (team.rail.me) 44 × 44.
- ➤ / J en paysage bas, page défilée (MJ-K2b) : ➤ atteint au centre (568, 667, 844), J à 8 px à droite, sans recouvrement ; #msgs 158/217/240 px. ➤ = 40 px de large (mineur).

## Nouveaux constats
- **N1 (bloquant, 320/360/375)** : le rail ne défile plus — `.rail` overflow-x visible, scrollWidth 536 pour 320 de large ; le débord remonte jusqu'à `.content` (overflow-x hidden). Les rubriques au-delà de l'écran (Anträge, Anforderungen, ☀, DU) ne s'atteignent pas au doigt ; un scrollIntoView (focus, ancre) décale horizontalement tout `.content` (me : 492 → 276).
- **N2 (rogné)** : lignes de liste `.row` de 8 px trop larges (8..328 à 320, 8..675 à 667) à 320–375 et en paysage ; le bord droit (heure, pastille) est coupé par `.content`.
