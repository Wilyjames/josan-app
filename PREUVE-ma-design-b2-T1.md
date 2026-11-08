# PREUVE ma-design-b2 (navigation MA) — T1, responsive (C.rel-css, 08.11 ~04:40Z)

Tête claude/ma-design-b2 @ 19e2fd863e (prod 1e070f0f67 + claude/ma-design). VERDICT responsive : À REPRENDRE, 1 bloquant et 1 majeur.

## Conforme
- App.jsx 22520 / roles.js 1901 / styles.js 21440. L19914-19919 : MA_NAV_NEU ? <MaNav/> : l'ancienne nav, identique à la prod. Les pastilles passent par maPastille(id). Le repli rend les mêmes nœuds que la prod (même JSX, emballé dans un fragment).
- MA_NAV_NEU = true (maNavLogik.js:9). Les ancres ma-tab-* sont gardées dans MaNav.
- b2.cjs, 14 tailles × clair/sombre, vrai tap :
  · < 1024 : .mx-tabbar seule, position fixed, collée en bas ;
  · ≥ 1024 : .mx-side seule, fixée à gauche (padding-left 232 px + safe-area) ;
  · ancienne barre absente partout ; chaque onglet touché au point et ouvert au tap ; 0 défilement horizontal.
  1024, 1280, 1440 et 1920 : 8/8 verts.
- Safe-area : .mx-tabbar padding max(26px, env(safe-area-inset-bottom)) et côtés ; .maapp padding-bottom 84 px + env(...).
- Bas du contenu : .macontent finit au-dessus de la barre (390 : 760 contre une barre à 761 ; 768 : 940/942).

## B1 BLOQUANT — le bouton Josan (.jd-knopf, fixe) recouvre l'onglet Material à 768×1024
- Tête : la barre commence à 942 ; jd-knopf occupe 696..752 × 952..1008 ; le centre de « Material » touche jd-knopf, et le tap ouvre Josan au lieu de Material.
- Prod : barre à 965, Material touché (materialTreffer:true).
- C'est une RÉGRESSION de la nouvelle barre (82 px au lieu de 59, colonnes égales). Aux autres largeurs, jd-knopf mord aussi sur la barre (390 : jd jusqu'à 772, barre à 761 ; 844×390 : jd 318..374, barre à 308), sans couvrir le centre d'un onglet.
- Correctif : remonter jd-knopf au-dessus de la barre (bottom = hauteur de la barre + safe-area + marge) quand .mx-tabbar est là.

## M1 MAJEUR — le FAB du chat (.chat-fab) mord sur la barre
- 768×1024 : bas du FAB 948, barre 942. 844×390 : bas du FAB 314, barre 308.
- En prod, le FAB restait au-dessus de l'ancienne barre (948/965, 314/331). Même cause, même correctif.

Hors part : conformité palette et porte pixels → C.rel-k4.
