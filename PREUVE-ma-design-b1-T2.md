# PREUVE ma-design-b1 T2 — C.rel-css — B1-r2 @ 34b061cf17 (i56l / 1ino ; RENDU a7g6)

Verdict (responsive) : **À REPRENDRE**. B1 de T1 (cadre fixe) est levé, mais un nouveau bloquant apparaît : le FAB est sous J.

## Montage
La tête ne contient pas la coque 70a027a442 (elle a fusionné 3869d1c000). Copie locale non poussée : fusion de 70a027a442 (sans conflit), puis la ligne de montage du lot (RENDU-B1-r2-montage.md : L663 + L20012, repli ma.team=alt). App.jsx 22520. Harnais welt=palette, mid=ma-13.

## Levé
- Plus de `.mx-team-phoneWrap` fixe : les onglets Chats, Für dich et Mitteilungen sont visibles et touchés (le tap sur Für dich marche aux 14 tailles × 2, avec 0 erreur sur 84 mesures).
- Aucun défilement horizontal, débordement ni mot coupé ; les lignes de la liste sont touchées. ≥ 1024 avec .mx-side : 0 défaut.

## B1 (bloquant) — « Neue Nachricht » (.mx-team-fab) est sous le bouton Josan, à toutes les tailles de téléphone
- `.mx-team-fab` (fixe, z 9) et `.jd-knopf` (z 35, remonté au-dessus de la barre par B2) occupent la même place : à 390, FAB 318..374 × 704..760 et J 330..378 × 701..749 ; à 844×390, ils sont superposés (772..828).
- elementsFromPoint au centre du FAB renvoie jd-knopf ×3. Un tap au centre n'ouvre pas la feuille « neu ». Seul un liseré doré dépasse (team-390-T2.png). Même chose de 320 à 768, dans les deux thèmes (log : « FAB/J » à chaque taille < 1024).
- Correctif : empiler .mx-team-fab au-dessus de J, comme B2 l'a fait pour .chat-fab (`bottom: calc(var(--mx-tabbar-h) + env(safe-area-inset-bottom) + 12px + 48px + 12px)`), ou le décaler à gauche.

## M1 — « Anträge & Belege » (.mx-einr) est sous l'en-tête de la coque au téléphone
- Le bouton est en haut de la page (67..105 à 390, 99..137 à 320). elementFromPoint renvoie `.mx-top` à 320, 390 et 844×390 : il est caché sous l'en-tête collant, et le haut de page ne descend pas plus bas.
- Le DÉCIDÉ du lot (« reste affiché tant que l'en-tête ne porte pas .mx-einr ») n'est donc pas tenu dans les faits.

## Non jugé
2d7801c1fe, 22714a6c99 et 570b53b957 (postérieurs). La porte et la palette reviennent à C.rel-k4, M3 et M4 à C.aud-droits.
