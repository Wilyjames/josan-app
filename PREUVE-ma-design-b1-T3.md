# PREUVE ma-design-b1 T3 — C.rel-css — B1-r4 @ adbc5793f6 (60m9)

Verdict (responsive) : **ACCEPTÉ**. B1 et M1 de T2 sont levés. Un constat de beauté, non bloquant, est à corriger.

## Montage
La tête contient la coque f34eb327dd. Copie locale non poussée, avec la ligne de montage du lot (L663 + L20012, repli ma.team=alt). App.jsx 22520. Harnais welt=palette, mid=ma-13.

## Levé
- **B1 (FAB sous J)** : J est masqué par la coque, et `.mx-team-fab` est empilé au-dessus de la place de J. Au centre du FAB, elementsFromPoint renvoie mx-team-fab à 320, 390 et 844×390. Le tap ouvre le fil **Disposition**, avec composer, à 390 et à 1440 (team-390-T3.png).
- **M1 (« Anträge & Belege » sous l'en-tête)** : le bouton est dans la coque par MaKopfSlot (10..54) et il est touché à 320, 390 et 844.
- 14 tailles × clair/sombre × Chats, Für dich et Archiv (RESPONSIVE-14x2-T3.log, 84 mesures, 0 erreur) : 0 recouvrement FAB/barre ou FAB/J, aucun défilement horizontal, débordement ni mot coupé, 0 élément non touché. Le « SVG +43/131/93 » du log est le SVG du FAB fixe : un faux positif.

## Constat de beauté (règle de Wilfrid, précision 2) — à corriger, non bloquant
- La hauteur du FAB reprend la pile du téléphone : `bottom: 83 + 12 + 48 + 12 px`, soit la barre plus la place de J. **J est masqué par la coque**, il reste donc un vide de 60 px au téléphone.
- **Au bureau** (.mx-team-dk, en sticky), le FAB flotte à 155 px du bas, au milieu de la liste, sur les rangées Disposition et Sakra (à 1440 : 609..665 × 689..745 ; team-1440-T3.png). Il est mal aligné et passe sur le contenu.
- Correctif : au téléphone, `bottom: calc(var(--mx-tabbar-h) + env(safe-area-inset-bottom) + 12px)` tant que J est masqué ; au bureau, `bottom:16px`.

## Non jugé
d12f9bf528 et 31fa753ed8 (postérieurs). La porte brute revient à C.rel-k4, la quittance à C.aud-droits.
