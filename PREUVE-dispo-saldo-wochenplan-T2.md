# PREUVE dispo-saldo-wochenplan T2 — 981d07a678 (delta E1 + m1, C.rel-css)

App.jsx 22520, styles.js 21440 ✓. Delta : styles.js (+5/−5, Kasten collé ≥ 600 px, HEUTE), bancs.
- **E1 levé (≥ 768)** : saut à l'ouverture 2841 → 3216 (768), 2634 → 2832 (1024), 2368 → 2657 (1440), au lieu de ≈ 4300.
- **m1 levé** : `.wm-today` dans `.wm` (713..750 ≤ 754 ; 957..994 ≤ 998).
- **E2 (bloquant, paysage bas)** : le Kasten collé occupe 62 % de la hauteur. Bande libre entre la tête de semaine collée et le Kasten : **26 px à 667×375**, 87 px à 844×390 (272 à 768×1024, 187 à 1024×768, 306 à 1440×900). À 667×375, le plan disparaît derrière le Kasten tant qu'il est ouvert (kasten-colle-667-et-J-1440.png).
- **E3 (couvert par J)** : le bouton J (.jd-knopf) recouvre les boutons du bas du Kasten collé (« Unterkunft suchen », « × ») : 13 à 667/768, 10 à 1024, 5 à 1280/1440 (elementFromPoint). La prod (Kasten dans le flux) : 0.
- 320–600 : Kasten en feuille fixe, inchangé.
